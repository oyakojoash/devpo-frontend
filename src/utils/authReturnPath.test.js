import { createLoginPath, getLoginReturnTo, safeInternalReturnPath } from './authReturnPath';

test('login return path preserves an internal product URL and referral query', () => {
  const loginPath = createLoginPath('/products/mp_507f1f77bcf86cd799439014?ref=P-abcdefghijklmnop');
  expect(getLoginReturnTo(loginPath.slice(loginPath.indexOf('?'))))
    .toBe('/products/mp_507f1f77bcf86cd799439014?ref=P-abcdefghijklmnop');
});

test.each([
  'https://attacker.example/path',
  '//attacker.example/path',
  '/\\attacker.example/path',
  '/login?returnTo=/products/1',
])('unsafe return path %s falls back to account', (path) => {
  expect(safeInternalReturnPath(path)).toBe('/account');
});

test('registration mode can return to the same validated login destination', () => {
  const intended = '/products/mp_507f1f77bcf86cd799439014?ref=P-abcdefghijklmnop';
  const search = createLoginPath(intended).slice('/login'.length);
  // Registration is a local mode toggle on Login, so its URL query remains intact.
  expect(getLoginReturnTo(search)).toBe(intended);
});
