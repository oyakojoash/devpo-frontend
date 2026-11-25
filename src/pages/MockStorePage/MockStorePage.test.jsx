import React from 'react';
import { act } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import MockStorePage from './MockStorePage';
import { MockCustomerProvider } from '../../context/MockCustomerContext';

jest.mock('../../components/stories/Stories', () => () => null);
jest.mock('../../components/product/product', () => () => null);
jest.mock('../../data/mockStores', () => ({ getMockStore: () => undefined }));
jest.mock('../../services/vendorProductService', () => ({ getProductsForVendor: jest.fn(() => Promise.resolve([])) }));
jest.mock('../../services/vendorProfileService', () => ({
  getVendorProfile: jest.fn(() => Promise.resolve({
    id: 'dvepo-local-fixture-merchant-store-6adbc48d90d2e7a95bb69c6d',
    name: 'Fixture Merchant', description: 'Demo storefront',
  })),
}));

test('demo storefront messaging is disabled and does not navigate with the Vendor ID', async () => {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(<MockCustomerProvider><MemoryRouter initialEntries={['/stores/vendor-1']}><Routes>
      <Route path="/stores/:storeId" element={<MockStorePage />} />
      <Route path="/messages/:conversationId" element={<p>Messaging route</p>} />
    </Routes></MemoryRouter></MockCustomerProvider>);
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  const messagingAction = [...container.querySelectorAll('button')].find((button) => button.textContent.includes('Messaging unavailable'));
  expect(messagingAction.disabled).toBe(true);
  expect(container.textContent).toContain('Messaging is unavailable for this demo storefront');
  expect(container.querySelector('a[href*="/messages/"]')).toBeNull();
  expect(container.textContent).not.toContain('Messaging route');

  act(() => root.unmount());
  container.remove();
});
