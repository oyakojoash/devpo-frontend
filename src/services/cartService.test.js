import { removeFromCart, updateCart } from './cartService';
import API from '../api/api';

jest.mock('../api/api', () => ({
  __esModule: true,
  default: { post: jest.fn(), delete: jest.fn() },
}));

describe('source-aware cart API contract', () => {
  beforeEach(() => jest.clearAllMocks());

  test('keeps old callers compatible by sending legacy sourceType by default', async () => {
    API.post.mockResolvedValue({ data: { items: [] } });
    await updateCart('507f1f77bcf86cd799439001', 2);
    expect(API.post).toHaveBeenCalledWith('/api/cart', {
      productId: '507f1f77bcf86cd799439001', sourceType: 'product', quantity: 2,
    });
  });

  test('sends Merchant identity and source on updates and removals', async () => {
    API.post.mockResolvedValue({ data: { items: [] } });
    API.delete.mockResolvedValue({ data: { items: [] } });
    await updateCart('507f1f77bcf86cd799439001', 3, 'merchantProduct');
    await removeFromCart('507f1f77bcf86cd799439001', 'merchantProduct');
    expect(API.post).toHaveBeenCalledWith('/api/cart', {
      productId: '507f1f77bcf86cd799439001', sourceType: 'merchantProduct', quantity: 3,
    });
    expect(API.delete).toHaveBeenCalledWith('/api/cart/507f1f77bcf86cd799439001', {
      params: { sourceType: 'merchantProduct' },
    });
  });
});
