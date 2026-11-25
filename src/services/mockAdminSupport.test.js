import { ADMIN_SUPPORT_CONVERSATION_ID } from '../data/mockAdminSupport';
import { addLocalSupportMessage, getMockAdminSupportConversation } from './mockAdminSupportService';

describe('mock admin support conversation', () => {
  test('uses a stable support ID and separate support topic history', () => {
    const conversation = getMockAdminSupportConversation();

    expect(conversation.id).toBe(ADMIN_SUPPORT_CONVERSATION_ID);
    expect(conversation.messages.some((message) => message.topic === 'Orders')).toBe(true);
    expect(conversation.messages.some((message) => message.topic === 'Delivery issues')).toBe(true);
  });

  test('adds messages only to the returned local conversation state', () => {
    const original = getMockAdminSupportConversation();
    const updated = addLocalSupportMessage(original, 'A sample support note', 'Payments');

    expect(updated.messages).toHaveLength(original.messages.length + 1);
    expect(updated.messages.at(-1)).toMatchObject({ topic: 'Payments', sender: 'customer', readStatus: 'Read · demo' });
    expect(original.messages).toHaveLength(4);
  });
});
