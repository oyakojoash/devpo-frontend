import React from 'react';
import { act } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import CustomerHubPage from './CustomerHubPage';
import { UserContext } from '../../context/UserContext';
import { customerMessagingService } from '../../services/customerMessagingService';

jest.mock('../../context/MockCustomerContext', () => ({
  useMockCustomer: () => ({ followedStoreIds: [], subscriptions: [], storeProfilesById: {} }),
}));
jest.mock('../../services/customerMessagingService', () => ({
  customerMessagingService: {
    getConversations: jest.fn(),
    getUnreadCount: jest.fn(),
  },
}));

test('Customer Hub links only to valid conversation IDs returned by the backend', async () => {
  const backendConversationId = '0123456789abcdef01234567';
  customerMessagingService.getConversations.mockResolvedValue({ conversations: [
    { id: backendConversationId, merchantId: 'abcdefabcdefabcdefabcdef', lastMessage: 'Backend conversation' },
    { id: 'dvepo-local-fixture-merchant-store-6adbc48d90d2e7a95bb69c6d', merchantId: 'vendor-id', lastMessage: 'Invalid fixture row' },
  ] });
  customerMessagingService.getUnreadCount.mockResolvedValue(0);

  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(<MemoryRouter><UserContext.Provider value={{ user: { id: 'customer-1' }, loading: false }}>
      <CustomerHubPage />
    </UserContext.Provider></MemoryRouter>);
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  expect(customerMessagingService.getConversations).toHaveBeenCalledWith({ limit: 3 });
  expect(container.querySelector(`a[href="/messages/${backendConversationId}"]`)).not.toBeNull();
  expect(container.querySelector('a[href*="dvepo-local-fixture"]')).toBeNull();
  expect(container.textContent).not.toContain('Invalid fixture row');

  act(() => root.unmount());
  container.remove();
});
