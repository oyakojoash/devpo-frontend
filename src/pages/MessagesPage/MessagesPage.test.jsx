import React from 'react';
import { act, Simulate } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import MessagesPage from './MessagesPage';
import { customerMessagingService } from '../../services/customerMessagingService';

jest.mock('../../services/customerMessagingService', () => ({
  __esModule: true,
  customerMessagingService: {
    getConversations: jest.fn(),
    getConversation: jest.fn(),
    getMessages: jest.fn(),
    sendMessage: jest.fn(),
    markConversationAsRead: jest.fn(),
    getUnreadCount: jest.fn(),
  },
  createClientMessageId: () => 'client-message-0001',
}));

const conversation = {
  id: '0123456789abcdef01234567',
  merchantId: '0123456789abcdef01234567',
  customerUnreadCount: 2,
  merchantUnreadCount: 0,
  lastMessage: 'Question about an item',
  lastMessageAt: '2026-10-31T10:00:00.000Z',
  updatedAt: '2026-10-31T10:00:00.000Z',
  createdAt: '2026-10-31T09:00:00.000Z',
};

const history = [{
  id: 'message-1',
  conversationId: conversation.id,
  senderId: 'customer-1',
  senderType: 'merchant',
  text: 'How can I help?',
  readAt: null,
  createdAt: '2026-10-31T09:30:00.000Z',
}];

function renderMessages(path = '/messages') {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/messages" element={<MessagesPage />} />
          <Route path="/messages/:conversationId" element={<MessagesPage />} />
        </Routes>
      </MemoryRouter>,
    );
  });
  return { container, root };
}

async function flushPromises() {
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)); });
}

beforeEach(() => {
  jest.clearAllMocks();
  customerMessagingService.getConversations.mockResolvedValue({ conversations: [conversation], hasMore: false, nextCursor: null });
  customerMessagingService.getConversation.mockResolvedValue(conversation);
  customerMessagingService.getMessages.mockResolvedValue({ messages: history, hasMore: false, nextCursor: null });
  customerMessagingService.markConversationAsRead.mockResolvedValue(1);
  customerMessagingService.getUnreadCount.mockResolvedValue(2);
});

afterEach(() => {
  document.body.innerHTML = '';
});

test('loads the authenticated inbox and displays backend unread counts', async () => {
  const { container, root } = renderMessages();
  await flushPromises();

  expect(container.textContent).toContain('2 unread messages');
  expect(container.textContent).toContain('Merchant 234567');
  expect(container.textContent).toContain('Question about an item');
  expect(customerMessagingService.getConversations).toHaveBeenCalledWith({ limit: 30 });

  act(() => root.unmount());
});

test('opens history for a valid MongoDB conversation ID, marks it read, and refreshes the unread count', async () => {
  customerMessagingService.getUnreadCount.mockResolvedValueOnce(2).mockResolvedValueOnce(0);
  const { container, root } = renderMessages(`/messages/${conversation.id}`);
  await flushPromises();

  expect(customerMessagingService.markConversationAsRead).toHaveBeenCalledWith(conversation.id);
  expect(customerMessagingService.getConversation).toHaveBeenCalledWith(conversation.id);
  expect(customerMessagingService.getMessages).toHaveBeenCalledWith(conversation.id, { limit: 30 });
  expect(container.textContent).toContain('How can I help?');
  expect(container.textContent).toContain('0 unread messages');

  act(() => root.unmount());
});

test('loads older history pages and merges messages without duplicates', async () => {
  customerMessagingService.getMessages
    .mockResolvedValueOnce({ messages: history, hasMore: true, nextCursor: 'older-cursor' })
    .mockResolvedValueOnce({ messages: [{ ...history[0], id: 'message-0', text: 'Earlier message', createdAt: '2026-10-31T09:00:00.000Z' }, history[0]], hasMore: false, nextCursor: null });
  const { container, root } = renderMessages(`/messages/${conversation.id}`);
  await flushPromises();

  const olderButton = [...container.querySelectorAll('button')].find((button) => button.textContent.includes('Load older messages'));
  await act(async () => {
    olderButton.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  expect(customerMessagingService.getMessages).toHaveBeenLastCalledWith(conversation.id, { limit: 30, before: 'older-cursor' });
  expect(container.textContent).toContain('Earlier message');
  expect(container.querySelectorAll('.chat-message-row')).toHaveLength(2);

  act(() => root.unmount());
});

test('sends a message with a client ID and renders the persisted response', async () => {
  customerMessagingService.sendMessage.mockResolvedValue({
    message: {
      id: 'message-2', conversationId: conversation.id, senderId: 'customer-1', senderType: 'customer',
      text: 'Thanks', readAt: null, createdAt: '2026-10-31T10:05:00.000Z',
    },
    idempotentReplay: false,
  });
  const { container, root } = renderMessages(`/messages/${conversation.id}`);
  await flushPromises();

  const input = container.querySelector('#message-draft');
  act(() => {
    Simulate.change(input, { target: { value: 'Thanks' } });
  });
  const form = container.querySelector('.chat-composer');
  await act(async () => {
    Simulate.submit(form);
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  expect(customerMessagingService.sendMessage).toHaveBeenCalledWith(conversation.id, 'Thanks', 'client-message-0001');
  expect(container.textContent).toContain('Thanks');

  act(() => root.unmount());
});

test('shows send failures and keeps the draft for retry', async () => {
  customerMessagingService.sendMessage.mockRejectedValue(new Error('Message could not be sent'));
  const { container, root } = renderMessages(`/messages/${conversation.id}`);
  await flushPromises();

  const input = container.querySelector('#message-draft');
  act(() => Simulate.change(input, { target: { value: 'Please retry' } }));
  const form = container.querySelector('.chat-composer');
  await act(async () => {
    Simulate.submit(form);
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  expect(container.textContent).toContain('Message could not be sent');
  expect(container.querySelector('#message-draft').value).toBe('Please retry');

  act(() => root.unmount());
});

test('rejects an invalid route ID without calling conversation-specific APIs', async () => {
  const invalidId = 'chat-dvepo-local-fixture-merchant-store-6adbc48d90d2e7a95bb69c6d';
  const { container, root } = renderMessages(`/messages/${invalidId}`);
  await flushPromises();

  expect(container.textContent).toContain('This conversation link is invalid or unavailable.');
  expect(container.textContent).toContain('Back to inbox');
  expect(customerMessagingService.getConversations).toHaveBeenCalled();
  expect(customerMessagingService.markConversationAsRead).not.toHaveBeenCalled();
  expect(customerMessagingService.getConversation).not.toHaveBeenCalled();
  expect(customerMessagingService.getMessages).not.toHaveBeenCalled();
  expect(customerMessagingService.sendMessage).not.toHaveBeenCalled();

  act(() => root.unmount());
});

test('shows inbox errors and offers a retry', async () => {
  customerMessagingService.getConversations.mockRejectedValue(new Error('Messaging service unavailable'));
  const { container, root } = renderMessages();
  await flushPromises();

  expect(container.textContent).toContain('Messaging service unavailable');
  expect(container.querySelector('[role="alert"]')).not.toBeNull();

  act(() => root.unmount());
});
