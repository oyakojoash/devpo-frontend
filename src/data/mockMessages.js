const minutesAgo = (minutes) => new Date(Date.now() - minutes * 60 * 1000).toISOString();

// Entirely fictional conversation examples for the local messaging prototype.
export const mockConversations = [
  {
    id: 'chat-market-lane',
    merchant: { id: 'market-lane', name: 'Market Lane', initials: 'ML', color: '#c46a43' },
    updatedAt: minutesAgo(12), unreadCount: 2,
    messages: [
      { id: 'ml-1', sender: 'merchant', text: 'Hello! What can I help you find today?', createdAt: minutesAgo(45), status: 'read' },
      { id: 'ml-2', sender: 'customer', text: 'Hi, do you have more home decor in this style?', createdAt: minutesAgo(30), status: 'read' },
      { id: 'ml-3', sender: 'merchant', text: 'We have a few lovely pieces in our demo collection.', createdAt: minutesAgo(12), status: 'read' },
    ],
  },
  {
    id: 'chat-urban-home',
    merchant: { id: 'urban-home', name: 'Urban Home', initials: 'UH', color: '#597a91' },
    updatedAt: minutesAgo(190), unreadCount: 0,
    messages: [
      { id: 'uh-1', sender: 'customer', text: 'I liked the everyday living collection.', createdAt: minutesAgo(230), status: 'read' },
      { id: 'uh-2', sender: 'merchant', text: 'Thanks for stopping by our demo shop!', createdAt: minutesAgo(190), status: 'read' },
    ],
  },
  {
    id: 'chat-the-style-edit',
    merchant: { id: 'the-style-edit', name: 'The Style Edit', initials: 'SE', color: '#927196' },
    updatedAt: minutesAgo(1440), unreadCount: 0,
    messages: [{ id: 'se-1', sender: 'merchant', text: 'Welcome! This is a sample conversation.', createdAt: minutesAgo(1440), status: 'read' }],
  },
  {
    id: 'chat-daily-finds',
    merchant: { id: 'daily-finds', name: 'Daily Finds', initials: 'DF', color: '#527d67' },
    updatedAt: minutesAgo(2880), unreadCount: 0,
    messages: [{ id: 'df-1', sender: 'merchant', text: 'This is a sample conversation with Daily Finds.', createdAt: minutesAgo(2880), status: 'read' }],
  },
  {
    id: 'chat-crafted-co',
    merchant: { id: 'crafted-co', name: 'Crafted Co.', initials: 'CC', color: '#986d4f' },
    updatedAt: minutesAgo(4320), unreadCount: 0,
    messages: [{ id: 'cc-1', sender: 'merchant', text: 'Thanks for visiting this demo storefront.', createdAt: minutesAgo(4320), status: 'read' }],
  },
];
