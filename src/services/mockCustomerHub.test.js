import { mockCustomerOrders, mockWishlist } from '../data/mockCustomerHub';
import { getMockStore, mockStores } from '../data/mockStores';
import { mockConversations } from '../data/mockMessages';

describe('mock customer hub and stores', () => {
  test('sample store IDs are stable across store pages and inbox conversations', () => {
    mockStores.forEach((store) => {
      expect(getMockStore(store.id)).toBe(store);
      expect(mockConversations.some((conversation) => conversation.id === `chat-${store.id}` && conversation.merchant.id === store.id)).toBe(true);
    });
  });

  test('sample shopping activity is explicitly demo data and routes to mock store IDs', () => {
    expect(mockCustomerOrders.every((order) => order.id.startsWith('DEMO-'))).toBe(true);
    mockWishlist.forEach((item) => expect(getMockStore(item.storeId)).toBeDefined());
    expect(getMockStore('vendor1')).toBe(getMockStore('the-style-edit'));
    expect(getMockStore('vendor2')).toBe(getMockStore('daily-finds'));
    expect(getMockStore('vendor3')).toBe(getMockStore('market-lane'));
  });
});
