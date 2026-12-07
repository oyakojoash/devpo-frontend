import API from '../api/api';
import {
  PENDING_REFERRAL_KEY,
  getAttributionCandidate,
  readPendingReferral,
  resolveAndRecordReferral,
  storePendingReferral,
} from './affiliateAttributionService';

jest.mock('../api/api', () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn() } }));

const code = 'P-abcdefghijklmnop';
const productId = 'mp_507f1f77bcf86cd799439014';
const customerId = '507f1f77bcf86cd799439099';

function makeStorage() {
  const values = new Map();
  return {
    getItem: jest.fn((key) => values.get(key) || null),
    setItem: jest.fn((key, value) => values.set(key, value)),
    removeItem: jest.fn((key) => values.delete(key)),
  };
}

beforeEach(() => { API.get.mockReset(); API.post.mockReset(); });

test('does not resolve or submit while logged out or before product readiness', async () => {
  const storage = makeStorage();
  expect(await resolveAndRecordReferral({ referralCode: code, routeProductId: productId, displayedProductId: productId, customerId: '', storage })).toEqual({ status: 'not-ready' });
  expect(await resolveAndRecordReferral({ referralCode: code, routeProductId: productId, displayedProductId: 'mp_507f1f77bcf86cd799439015', customerId, storage })).toEqual({ status: 'not-ready' });
  expect(API.get).not.toHaveBeenCalled();
  expect(API.post).not.toHaveBeenCalled();
  expect(getAttributionCandidate({ referralCode: code, routeProductId: productId, displayedProductId: productId, customer: { _id: customerId }, userLoading: true, productLoading: false, productError: false })).toBeNull();
  expect(getAttributionCandidate({ referralCode: code, routeProductId: productId, displayedProductId: productId, customer: { _id: customerId }, userLoading: false, productLoading: true, productError: false })).toBeNull();
  expect(getAttributionCandidate({ referralCode: code, routeProductId: productId, displayedProductId: productId, customer: { _id: customerId }, userLoading: false, productLoading: false, productError: true })).toBeNull();
});

test('records only after resolver confirms the displayed product and clears pending after success', async () => {
  const storage = makeStorage();
  storePendingReferral(code, productId, storage);
  API.get.mockResolvedValue({ data: { productId } });
  API.post.mockResolvedValue({ status: 201, data: { attribution: { productId: productId.slice(3) } } });

  await expect(resolveAndRecordReferral({ referralCode: code, routeProductId: productId, displayedProductId: productId, customerId, storage }))
    .resolves.toEqual({ status: 'recorded' });
  expect(API.post).toHaveBeenCalledWith('/api/affiliate/attribution', { referralCode: code });
  expect(readPendingReferral(storage)).toBeNull();
});

test('remembers confirmed submissions across repeated product navigation', async () => {
  const storage = makeStorage();
  storePendingReferral(code, productId, storage);
  API.get.mockResolvedValue({ data: { productId } });
  API.post.mockResolvedValue({ status: 201, data: { attribution: { productId: productId.slice(3) } } });
  const input = { referralCode: code, routeProductId: productId, displayedProductId: productId, customerId: '507f1f77bcf86cd799439096', storage };

  await resolveAndRecordReferral(input);
  storePendingReferral(code, productId, storage);
  await expect(resolveAndRecordReferral(input)).resolves.toEqual({ status: 'already-recorded' });
  expect(API.post).toHaveBeenCalledTimes(1);
  expect(readPendingReferral(storage)).toBeNull();
});

test('rejects referral product mismatch without posting', async () => {
  const storage = makeStorage();
  storePendingReferral(code, productId, storage);
  API.get.mockResolvedValue({ data: { productId: 'mp_507f1f77bcf86cd799439015' } });
  await expect(resolveAndRecordReferral({ referralCode: code, routeProductId: productId, displayedProductId: productId, customerId, storage }))
    .resolves.toEqual({ status: 'product-mismatch' });
  expect(API.post).not.toHaveBeenCalled();
  expect(getAttributionCandidate({ referralCode: code, routeProductId: productId, displayedProductId: 'mp_507f1f77bcf86cd799439015', customer: { _id: customerId }, userLoading: false, productLoading: false, productError: false })).toBeNull();
});

test('deduplicates overlapping Strict Mode submissions for the same customer and product', async () => {
  const storage = makeStorage();
  const strictModeCustomerId = '507f1f77bcf86cd799439097';
  storePendingReferral(code, productId, storage);
  API.get.mockResolvedValue({ data: { productId } });
  let finishPost;
  API.post.mockReturnValue(new Promise((resolve) => { finishPost = resolve; }));
  const input = { referralCode: code, routeProductId: productId, displayedProductId: productId, customerId: strictModeCustomerId, storage };
  const first = resolveAndRecordReferral(input);
  const second = resolveAndRecordReferral(input);
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(API.post).toHaveBeenCalledTimes(1);
  finishPost({ status: 201, data: { attribution: { productId: productId.slice(3) } } });
  await expect(Promise.all([first, second])).resolves.toEqual([{ status: 'recorded' }, { status: 'recorded' }]);
});

test('keeps pending referral after network failure and clears on a clearly ineligible response', async () => {
  const storage = makeStorage();
  const freshCustomerId = '507f1f77bcf86cd799439098';
  storePendingReferral(code, productId, storage);
  API.get.mockResolvedValue({ data: { productId } });
  API.post.mockRejectedValueOnce(new Error('network down'));
  await expect(resolveAndRecordReferral({ referralCode: code, routeProductId: productId, displayedProductId: productId, customerId: freshCustomerId, storage })).rejects.toThrow('network down');
  expect(readPendingReferral(storage)).toEqual({ referralCode: code, productId });

  API.post.mockRejectedValueOnce({ response: { status: 409 } });
  await expect(resolveAndRecordReferral({ referralCode: code, routeProductId: productId, displayedProductId: productId, customerId: freshCustomerId, storage })).rejects.toEqual({ response: { status: 409 } });
  expect(storage.getItem(PENDING_REFERRAL_KEY)).toBeNull();
});
