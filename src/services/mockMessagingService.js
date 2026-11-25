import { mockConversations } from '../data/mockMessages';

const cloneConversations = () => mockConversations.map((conversation) => ({
  ...conversation,
  merchant: { ...conversation.merchant },
  messages: conversation.messages.map((message) => ({ ...message })),
}));

// Local-only mock source. Delay simulates loading without making a network request.
export function loadMockConversations({ conversationId, vendorName } = {}) {
  return new Promise((resolve) => window.setTimeout(() => {
    const conversations = cloneConversations();
    if (conversationId && vendorName && !conversations.some((item) => item.id === conversationId)) {
      const vendorId = conversationId.startsWith('chat-') ? conversationId.slice(5) : conversationId;
      conversations.unshift({
        id: conversationId,
        merchant: { id: vendorId, name: vendorName, initials: vendorName.slice(0, 2).toUpperCase(), color: '#64748b' },
        updatedAt: new Date().toISOString(),
        unreadCount: 0,
        messages: [],
      });
    }
    resolve(conversations);
  }, 350));
}

export function createLocalMessage(conversation, text) {
  const now = new Date().toISOString();
  return {
    ...conversation,
    updatedAt: now,
    messages: [...conversation.messages, {
      id: `local-${Date.now()}`,
      sender: 'customer',
      text,
      createdAt: now,
      status: 'read',
    }],
  };
}
