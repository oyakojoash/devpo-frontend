import getFullImagePath from './getFullImagePath';
import { API_BASE_URL } from '../api/api';

jest.mock('../api/api', () => ({ API_BASE_URL: 'https://api.example.test' }));

test('routes a bare uploaded filename through the backend image proxy', () => {
  expect(getFullImagePath('uploaded image.jpg')).toBe(
    `${API_BASE_URL}/api/images/uploaded%20image.jpg`
  );
});

test('routes Merchant image references through backend image routes', () => {
  expect(getFullImagePath('/api/images/merchant item.jpg', '/images/fallback.jpeg', 'merchantProduct')).toBe(
    `${API_BASE_URL}/api/images/merchant%20item.jpg`
  );
  expect(getFullImagePath('merchant item.jpg', '/images/fallback.jpeg', 'merchantProduct')).toBe(
    `${API_BASE_URL}/api/images/merchant%20item.jpg`
  );
  expect(getFullImagePath('/prod/img1.jpeg', '/images/fallback.jpeg', 'merchantProduct')).toBe(
    `${API_BASE_URL}/images/prod/img1.jpeg`
  );
  expect(getFullImagePath('', '/images/fallback.jpeg', 'merchantProduct')).toBe(
    `${API_BASE_URL}/images/fallback.jpeg`
  );
});

test('keeps rooted legacy product paths in the frontend public directory', () => {
  expect(getFullImagePath('/prod/img1.jpeg', '/images/fallback.jpeg', 'product')).toBe('/prod/img1.jpeg');
  expect(getFullImagePath('/prod/img1.jpeg')).toBe('/prod/img1.jpeg');
});

test('encodes special filename characters once and preserves absolute Cloudinary URLs', () => {
  expect(getFullImagePath('HP (640)+100% café.jpg')).toBe(
    `${API_BASE_URL}/api/images/HP%20(640)%2B100%25%20caf%C3%A9.jpg`
  );
  expect(getFullImagePath('https://res.cloudinary.com/demo/image/upload/a%20b.jpg')).toBe(
    'https://res.cloudinary.com/demo/image/upload/a%20b.jpg'
  );
});

test('preserves explicit local image paths and backend image paths', () => {
  expect(getFullImagePath('/prod one/img3.jpeg')).toBe('/prod%20one/img3.jpeg');
  expect(getFullImagePath('/images/products/local.jpg')).toBe(
    `${API_BASE_URL}/images/products/local.jpg`
  );
  expect(getFullImagePath('/images/products/example.jpeg')).toBe(
    `${API_BASE_URL}/images/products/example.jpeg`
  );
  expect(getFullImagePath('vendors/logo.jpg')).toBe(
    `${API_BASE_URL}/images/vendors/logo.jpg`
  );
  expect(getFullImagePath('/api/images/uploaded.jpg')).toBe(
    `${API_BASE_URL}/api/images/uploaded.jpg`
  );
  expect(getFullImagePath('/api/images/example.jpeg')).toBe(
    `${API_BASE_URL}/api/images/example.jpeg`
  );
});

test('preserves full HTTP(S) URLs', () => {
  expect(getFullImagePath('https://cdn.example.test/image.jpg')).toBe(
    'https://cdn.example.test/image.jpg'
  );
  expect(getFullImagePath('http://cdn.example.test/image.jpg')).toBe(
    'http://cdn.example.test/image.jpg'
  );
});

test('resolves vendor logos from uploaded filenames, local paths, and absolute URLs', () => {
  expect(getFullImagePath('vendor-logo.jpg')).toBe(
    `${API_BASE_URL}/api/images/vendor-logo.jpg`
  );
  expect(getFullImagePath('vendors/vendor-logo.jpg')).toBe(
    `${API_BASE_URL}/images/vendors/vendor-logo.jpg`
  );
  expect(getFullImagePath('https://cdn.example.test/vendor-logo.jpg')).toBe(
    'https://cdn.example.test/vendor-logo.jpg'
  );
});

test('uses the provided local fallback for a missing image', () => {
  expect(getFullImagePath('')).toBe(
    `${API_BASE_URL}/images/fallback.jpeg`
  );
  expect(getFullImagePath(undefined)).toBe(
    `${API_BASE_URL}/images/fallback.jpeg`
  );
  expect(getFullImagePath(null, '/images/custom-fallback.jpeg')).toBe(
    `${API_BASE_URL}/images/custom-fallback.jpeg`
  );
});
