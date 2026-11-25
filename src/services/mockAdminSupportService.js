import { mockAdminSupportConversation } from '../data/mockAdminSupport';

export function getMockAdminSupportConversation() {
  return {
    ...mockAdminSupportConversation,
    recipient: { ...mockAdminSupportConversation.recipient },
    messages: mockAdminSupportConversation.messages.map((message) => ({ ...message })),
  };
}

export function addLocalSupportMessage(conversation, text, topic) {
  const createdAt = new Date().toISOString();
  return {
    ...conversation,
    messages: [...conversation.messages, {
      id: `support-local-${Date.now()}`,
      sender: 'customer',
      topic,
      text,
      createdAt,
      readStatus: 'Read · demo',
    }],
  };
}
