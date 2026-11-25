import { getCheckoutAttemptSignature } from './checkoutAttempt';

const userInfo = { name: 'Customer', email: '', phone: '' };

test('checkout signatures preserve Vendor and Merchant product source identity', () => {
  const vendorAttempt = getCheckoutAttemptSignature({
    products: [{ productId: '507f1f77bcf86cd799439001', sourceType: 'product', quantity: 1 }],
    userInfo,
  });
  const merchantAttempt = getCheckoutAttemptSignature({
    products: [{ productId: '507f1f77bcf86cd799439001', sourceType: 'merchantProduct', quantity: 1 }],
    userInfo,
  });

  expect(vendorAttempt).not.toBe(merchantAttempt);
});

test('checkout signatures combine duplicate lines only within the same product source', () => {
  const signature = getCheckoutAttemptSignature({
    products: [
      { productId: '507f1f77bcf86cd799439001', sourceType: 'product', quantity: 1 },
      { productId: '507f1f77bcf86cd799439001', sourceType: 'merchantProduct', quantity: 2 },
      { productId: '507f1f77bcf86cd799439001', sourceType: 'product', quantity: 2 },
    ],
    userInfo,
  });

  expect(signature).toContain('"sourceType":"product","quantity":3');
  expect(signature).toContain('"sourceType":"merchantProduct","quantity":2');
});
