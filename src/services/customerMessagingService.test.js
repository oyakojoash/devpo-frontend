import API from '../api/api';
import { createClientMessageId, customerMessagingService } from './customerMessagingService';

jest.mock('../api/api', () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), patch: jest.fn() },
}));

const configHasCustomerAuth = (config) => {
  expect(config.withCredentials).toBe(true);
  expect(config.headers['X-Messaging-Account-Type']).toBe('customer');
};

beforeEach(() => jest.clearAllMocks());

test('lists conversations with pagination and Customer credentials', async () => {
  API.get.mockResolvedValue({ data: { conversations: [], nextCursor: 'cursor', hasMore: true } });

  await expect(customerMessagingService.getConversations({ limit: 15, before: 'cursor-in' }))
    .resolves.toEqual({ conversations: [], nextCursor: 'cursor', hasMore: true });

  expect(API.get).toHaveBeenCalledWith('/api/messages/conversations', expect.objectContaining({
    params: { limit: 15, before: 'cursor-in' },
  }));
  configHasCustomerAuth(API.get.mock.calls[0][1]);
});

test('loads a conversation and a paginated message history', async () => {
  API.get
    .mockResolvedValueOnce({ data: { conversation: { id: 'conversation/1' } } })
    .mockResolvedValueOnce({ data: { messages: [], nextCursor: 'older', hasMore: true } });

  await expect(customerMessagingService.getConversation('conversation/1'))
    .resolves.toEqual({ id: 'conversation/1' });
  await expect(customerMessagingService.getMessages('conversation/1', { limit: 30, before: 'older-in' }))
    .resolves.toEqual({ messages: [], nextCursor: 'older', hasMore: true });

  expect(API.get.mock.calls[0][0]).toBe('/api/messages/conversations/conversation%2F1');
  expect(API.get.mock.calls[1][0]).toBe('/api/messages/conversations/conversation%2F1/messages');
  expect(API.get.mock.calls[1][1].params).toEqual({ limit: 30, before: 'older-in' });
  API.get.mock.calls.forEach(([, config]) => configHasCustomerAuth(config));
});

test('sends idempotent message payloads, marks read, and retrieves unread counts', async () => {
  API.post.mockResolvedValue({ data: { message: { id: 'message-1' }, idempotentReplay: false } });
  API.patch.mockResolvedValue({ data: { markedRead: 2 } });
  API.get.mockResolvedValue({ data: { unreadCount: 4 } });

  await customerMessagingService.sendMessage('conversation-1', 'Hello', 'client-message-0001');
  await expect(customerMessagingService.markConversationAsRead('conversation-1')).resolves.toBe(2);
  await expect(customerMessagingService.getUnreadCount()).resolves.toBe(4);

  expect(API.post).toHaveBeenCalledWith(
    '/api/messages/conversations/conversation-1/messages',
    { text: 'Hello', clientMessageId: 'client-message-0001' },
    expect.any(Object),
  );
  configHasCustomerAuth(API.post.mock.calls[0][2]);
  expect(API.patch).toHaveBeenCalledWith('/api/messages/conversations/conversation-1/read', {}, expect.any(Object));
  configHasCustomerAuth(API.patch.mock.calls[0][2]);
  configHasCustomerAuth(API.get.mock.calls[0][1]);
});

test('client message IDs meet the backend format requirement', () => {
  expect(createClientMessageId()).toMatch(/^[A-Za-z0-9_-]{8,128}$/);
});

test('surfaces API errors to the caller', async () => {
  const error = Object.assign(new Error('Request failed'), { response: { data: { message: 'Session expired' } } });
  API.get.mockRejectedValue(error);

  await expect(customerMessagingService.getUnreadCount()).rejects.toBe(error);
});
