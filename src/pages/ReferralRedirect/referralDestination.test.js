import { referralDestination } from './referralDestination';

test('storefront destination targets the product page and preserves the referral code', () => {
  expect(referralDestination('mp_507f1f77bcf86cd799439014', 'P-abcdefghijklmnop'))
    .toBe('/products/mp_507f1f77bcf86cd799439014?ref=P-abcdefghijklmnop');
});

test('unavailable or malformed product IDs are rejected safely', () => {
  expect(() => referralDestination(undefined, 'P-abcdefghijklmnop')).toThrow('This product is unavailable.');
});
