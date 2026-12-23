import React from 'react';
import { act } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import CustomerHubPage from './CustomerHubPage';
import { UserContext } from '../../context/UserContext';
import { customerMessagingService } from '../../services/customerMessagingService';
import { getUserOrders } from '../../services/orderService';

jest.mock('../../context/MockCustomerContext', () => ({
  useMockCustomer: () => ({ followedStoreIds: [], subscriptions: [], storeProfilesById: {} }),
}));
jest.mock('../../services/customerMessagingService', () => ({
  customerMessagingService: {
    getConversations: jest.fn(),
    getUnreadCount: jest.fn(),
  },
}));
jest.mock('../../services/orderService', () => ({
  getUserOrders: jest.fn(),
}));

test('Customer Hub links only to valid conversation IDs returned by the backend', async () => {
  const backendConversationId = '0123456789abcdef01234567';
  customerMessagingService.getConversations.mockResolvedValue({ conversations: [
    { id: backendConversationId, merchantId: 'abcdefabcdefabcdefabcdef', lastMessage: 'Backend conversation' },
    { id: 'dvepo-local-fixture-merchant-store-6adbc48d90d2e7a95bb69c6d', merchantId: 'vendor-id', lastMessage: 'Invalid fixture row' },
  ] });
  customerMessagingService.getUnreadCount.mockResolvedValue(0);
  getUserOrders.mockResolvedValue([{
    _id: 'order-123', status: 'processing', createdAt: '2026-10-12T10:00:00.000Z', totalPrice: 4300,
    merchantGroups: [], vendorGroups: [], products: [],
  }]);

  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(<MemoryRouter><UserContext.Provider value={{ user: { id: 'customer-1', fullName: 'Real Customer', email: 'customer@example.com' }, loading: false }}>
      <CustomerHubPage />
    </UserContext.Provider></MemoryRouter>);
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  expect(customerMessagingService.getConversations).toHaveBeenCalledWith({ limit: 3 });
  expect(getUserOrders).toHaveBeenCalledTimes(1);
  expect(container.textContent).toContain('Real Customer');
  expect(container.textContent).toContain('customer@example.com');
  expect(container.textContent).toContain('order-123');
  expect(container.textContent).toContain('KSh 4,300');
  expect(container.textContent).not.toContain('DEMO-2048');
  expect(container.querySelector(`a[href="/messages/${backendConversationId}"]`)).not.toBeNull();
  expect(container.querySelector('a[href*="dvepo-local-fixture"]')).toBeNull();
  expect(container.textContent).not.toContain('Invalid fixture row');

  act(() => root.unmount());
  container.remove();
});
