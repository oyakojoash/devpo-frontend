import API from '../api/api';

const REQUEST_CONFIG = {
  withCredentials: true,
  headers: { 'X-Messaging-Account-Type': 'customer' },
};

function createClientMessageId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID().replace(/-/g, '');
  }

  if (globalThis.crypto?.getRandomValues) {
    return Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)))
      .map((value) => value.toString(16).padStart(2, '0'))
      .join('');
  }

  return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 18)}`;
}

function pageParams({ limit = 30, before } = {}) {
  return { limit, ...(before ? { before } : {}) };
}

export const customerMessagingService = {
  async getConversations(options = {}) {
    const response = await API.get('/api/messages/conversations', {
      ...REQUEST_CONFIG,
      params: pageParams(options),
    });
    return response.data;
  },

  async getConversation(conversationId) {
    const response = await API.get(
      `/api/messages/conversations/${encodeURIComponent(conversationId)}`,
      REQUEST_CONFIG,
    );
    return response.data.conversation;
  },
   
  async createConversation(merchantId) {
    if (
      typeof merchantId !== 'string' ||
      !/^[a-f\d]{24}$/i.test(merchantId)
    ) {
      throw new Error('A valid Merchant ID is required to start a conversation.');
    }

    const response = await API.post(
      '/api/messages/conversations',
      { merchantId },
      REQUEST_CONFIG,
    );

    return response.data;
  },

  async getMessages(conversationId, options = {}) {
    const response = await API.get(
      `/api/messages/conversations/${encodeURIComponent(conversationId)}/messages`,
      { ...REQUEST_CONFIG, params: pageParams(options) },
    );
    return response.data;
  },

  async sendMessage(conversationId, text, clientMessageId = createClientMessageId()) {
    const response = await API.post(
      `/api/messages/conversations/${encodeURIComponent(conversationId)}/messages`,
      { text, clientMessageId },
      REQUEST_CONFIG,
    );
    return response.data;
  },

  async markConversationAsRead(conversationId) {
    const response = await API.patch(
      `/api/messages/conversations/${encodeURIComponent(conversationId)}/read`,
      {},
      REQUEST_CONFIG,
    );
    return response.data.markedRead;
  },

  async getUnreadCount() {
    const response = await API.get('/api/messages/unread-count', REQUEST_CONFIG);
    return response.data.unreadCount;
  },
};

export { createClientMessageId };
