export const mockCustomerProfile = {
  name: 'Alex Demo', email: 'alex.demo@example.test', initials: 'AD', memberSince: 'Demo member',
};

export const mockCustomerOrders = [
  { id: 'DEMO-2048', status: 'Processing', date: '2026-10-12', items: 'Desk lamp, Storage basket', total: 4300 },
  { id: 'DEMO-1972', status: 'Delivered', date: '2026-09-28', items: 'Everyday tote', total: 1800 },
];

export const mockAddresses = [
  { id: 'address-home-demo', label: 'Home', recipient: 'Alex Demo', phone: '0712 000 000', county: 'Nairobi', town: 'Nairobi', area: 'Kilimani', building: 'Demo House, Apt 2', instructions: 'Call on arrival.', isDefault: true },
];

export const mockWishlist = [
  { id: 'demo-lamp', storeId: 'urban-home', name: 'Warm Glow Desk Lamp', price: 2450, image: '/prod%20one/img7.jpeg' },
  { id: 'demo-vase', storeId: 'crafted-co', name: 'Sculpted Table Vase', price: 1450, image: '/prod%20one/img9.jpeg' },
];

export const mockRecentlyViewed = [
  { id: 'demo-speaker', storeId: 'market-lane', name: 'Pocket Bluetooth Speaker', price: 3200, image: '/prod%20one/img8.jpeg' },
  { id: 'demo-bag', storeId: 'the-style-edit', name: 'Everyday Carry Tote', price: 1800, image: '/prod%20one/img5.jpeg' },
];
