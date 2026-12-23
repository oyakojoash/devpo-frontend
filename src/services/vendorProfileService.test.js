import API from '../api/api';
import { getProductSellerProfile } from './vendorProfileService';

jest.mock('../api/api', () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

beforeEach(() => API.get.mockReset());

test('uses the Merchant profile embedded in the public Merchant product', async () => {
  const seller = {
    id: 'merchant-store-507f1f77bcf86cd799439011',
    name: 'Actual Merchant Store',
    logo: '/api/images/store-logo.png',
    merchantId: '507f1f77bcf86cd799439011',
  };

  await expect(getProductSellerProfile({
    sourceType: 'merchantProduct',
    vendorId: seller.id,
    vendor: seller,
  })).resolves.toEqual(seller);
  expect(API.get).not.toHaveBeenCalled();
});

test('uses the existing public Vendor endpoint for legacy products', async () => {
  const vendor = { id: 'legacy-store', name: 'Legacy Store', logo: '/legacy.png' };
  API.get.mockResolvedValue({ data: vendor });

  await expect(getProductSellerProfile({
    sourceType: 'product',
    vendorId: 'legacy-store',
  })).resolves.toEqual({ ...vendor, merchantId: '' });
  expect(API.get).toHaveBeenCalledWith('/api/vendors/legacy-store', { signal: undefined });
});
