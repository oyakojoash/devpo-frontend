export const ADMIN_SUPPORT_CONVERSATION_ID = 'support-dvepo-admin';

export const mockSupportTopics = [
  'Orders',
  'Payments',
  'Account access',
  'Delivery issues',
  'Complaints',
];

const minutesAgo = (minutes) => new Date(Date.now() - minutes * 60 * 1000).toISOString();

export const mockAdminSupportConversation = {
  id: ADMIN_SUPPORT_CONVERSATION_ID,
  recipient: { id: 'dvepo-admin-demo', name: 'Dvepo Admin Support', initials: 'DA' },
  messages: [
    { id: 'support-intro-1', sender: 'admin', topic: 'Account access', text: 'Welcome to the sample Dvepo support conversation. This inbox is only a local demo.', createdAt: minutesAgo(94) },
    { id: 'support-customer-1', sender: 'customer', topic: 'Orders', text: 'I would like help understanding an order update.', createdAt: minutesAgo(79), readStatus: 'Read · demo' },
    { id: 'support-admin-2', sender: 'admin', topic: 'Orders', text: 'This is a sample reply. No real support request was created.', createdAt: minutesAgo(65) },
    { id: 'support-admin-3', sender: 'admin', topic: 'Delivery issues', text: 'Choose a topic below and send a test message to see it appear here locally.', createdAt: minutesAgo(57) },
  ],
};
