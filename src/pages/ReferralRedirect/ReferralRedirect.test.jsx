import React from 'react';
import { act } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import ReferralRedirect from './ReferralRedirect';
import API from '../../api/api';
import { storePendingReferral } from '../../services/affiliateAttributionService';
import { referralDestination } from './referralDestination';

const mockNavigate = jest.fn();
let mockCode = '';

jest.mock('react-router-dom', () => ({
  useParams: () => ({ code: mockCode }),
  useNavigate: () => mockNavigate,
}), { virtual: true });

jest.mock('../../api/api', () => ({ __esModule: true, default: { get: jest.fn() } }));
jest.mock('../../services/affiliateAttributionService', () => ({
  isReferralCode: (value) => typeof value === 'string' && /^P-[A-Za-z0-9_-]{16}$/.test(value),
  storePendingReferral: jest.fn(),
}));

const code = 'P-abcdefghijklmnop';
const productId = 'mp_507f1f77bcf86cd799439014';

function mount(code) {
  mockCode = code;
  const container = document.createElement('div');
  const root = createRoot(container);
  act(() => root.render(<ReferralRedirect />));
  return { container, root };
}

afterEach(() => {
  document.body.innerHTML = '';
  API.get.mockReset();
  storePendingReferral.mockReset();
  mockNavigate.mockReset();
});

test('resolves a valid referral, records pending attribution, and redirects to product details', async () => {
  API.get.mockResolvedValue({ data: { productId } });
  const { container, root } = mount(code);
  await act(async () => { await Promise.resolve(); });

  expect(API.get).toHaveBeenCalledWith(`/api/affiliate/referrals/${code}`, expect.objectContaining({ withCredentials: false }));
  expect(storePendingReferral).toHaveBeenCalledWith(code, productId);
  expect(mockNavigate).toHaveBeenCalledWith(`/products/${productId}?ref=${code}`, { replace: true });
  act(() => root.unmount());
});

test('rejects a malformed referral code without making a request', () => {
  const { container, root } = mount('not-a-code');
  expect(container.querySelector('[role="alert"]')?.textContent || container.textContent)
    .toContain('This referral link is invalid.');
  expect(API.get).not.toHaveBeenCalled();
  act(() => root.unmount());
});

test('shows an invalid referral error for an ineligible or unknown referral', async () => {
  API.get.mockRejectedValue({ response: { status: 404 } });
  const { container, root } = mount(code);
  await act(async () => { await Promise.resolve(); });
  expect(container.querySelector('[role="alert"]').textContent).toContain('invalid or is no longer eligible');
  act(() => root.unmount());
});

test('handles a successful referral response with an unavailable product safely', async () => {
  API.get.mockResolvedValue({ data: {} });
  const { container, root } = mount(code);
  await act(async () => { await Promise.resolve(); });
  expect(container.querySelector('[role="alert"]').textContent).toContain('product is no longer available');
  expect(storePendingReferral).not.toHaveBeenCalled();
  expect(mockNavigate).not.toHaveBeenCalled();
  act(() => root.unmount());
});

test('shows a retryable network error', async () => {
  API.get.mockRejectedValue(new Error('network down'));
  const { container, root } = mount(code);
  await act(async () => { await Promise.resolve(); });
  expect(container.querySelector('[role="alert"]').textContent).toContain('could not reach the referral service');
  act(() => root.unmount());
});

test('redirect destination uses the existing product-detail route format', () => {
  expect(referralDestination(productId, code)).toBe(`/products/${productId}?ref=${code}`);
});
