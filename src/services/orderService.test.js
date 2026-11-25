import API from '../api/api';
import { placeOrder } from './orderService';

jest.mock('../api/api', () => ({ post: jest.fn() }));
jest.mock('../utils/logger', () => ({ error: jest.fn() }));

beforeEach(() => API.post.mockReset());

test('sends the idempotency key and propagates an ambiguous failure without automatic resubmission', async () => {
  const timeout = new Error('timeout');
  API.post.mockRejectedValue(timeout);
  const data = { products: [{ productId: 'product-a', quantity: 1 }] };

  await expect(placeOrder(data, 'attempt-key-000000001')).rejects.toBe(timeout);

  expect(API.post).toHaveBeenCalledTimes(1);
  expect(API.post).toHaveBeenCalledWith('/api/orders', data, {
    headers: { 'Idempotency-Key': 'attempt-key-000000001' },
  });
});
