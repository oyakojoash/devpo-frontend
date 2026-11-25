const recent = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

// Fictional sample records. Scores and ranks are illustrative and locally computed.
export const mockTrendingProducts = [
  { id: 'demo-lamp', name: 'Warm Glow Desk Lamp', price: 2450, image: '/prod%20one/img7.jpeg', category: 'Home', merchant: 'Urban Home', popularity: 98, createdAt: recent(1), rank: 1 },
  { id: 'demo-speaker', name: 'Pocket Bluetooth Speaker', price: 3200, image: '/prod%20one/img8.jpeg', category: 'Electronics', merchant: 'Market Lane', popularity: 92, createdAt: recent(2), rank: 2 },
  { id: 'demo-bag', name: 'Everyday Carry Tote', price: 1800, image: '/prod%20one/img5.jpeg', category: 'Style', merchant: 'The Style Edit', popularity: 89, createdAt: recent(3), rank: 3 },
  { id: 'demo-stand', name: 'Compact Laptop Stand', price: 2750, image: '/prod%20one/img3.jpeg', category: 'Electronics', merchant: 'Daily Finds', popularity: 81, createdAt: recent(4), rank: 4 },
  { id: 'demo-vase', name: 'Sculpted Table Vase', price: 1450, image: '/prod%20one/img9.jpeg', category: 'Home', merchant: 'Crafted Co.', popularity: 77, createdAt: recent(5), rank: 5 },
  { id: 'demo-scarf', name: 'Soft Weekend Scarf', price: 1250, image: '/prod%20one/img2.jpeg', category: 'Style', merchant: 'The Style Edit', popularity: 73, createdAt: recent(6), rank: 6 },
];

export const mockTrendingMerchants = [
  { id: 'trend-merchant-urban', storeId: 'urban-home', name: 'Urban Home', initials: 'UH', category: 'Home', description: 'Comfortable accents for everyday spaces.', score: 96, color: '#597a91' },
  { id: 'trend-merchant-market', storeId: 'market-lane', name: 'Market Lane', initials: 'ML', category: 'Electronics', description: 'Useful finds selected for daily life.', score: 91, color: '#c46a43' },
  { id: 'trend-merchant-style', storeId: 'the-style-edit', name: 'The Style Edit', initials: 'SE', category: 'Style', description: 'Small edits for a personal wardrobe.', score: 86, color: '#927196' },
];

export const mockTrendingPromotions = [
  { id: 'demo-promo-home', title: 'A little refresh', detail: 'Sample 10% offer on selected home accents', category: 'Home', code: 'DEMO-HOME', endsAt: recent(-5) },
  { id: 'demo-promo-style', title: 'Weekend style edit', detail: 'Sample free delivery on selected style picks', category: 'Style', code: 'DEMO-STYLE', endsAt: recent(-3) },
  { id: 'demo-promo-tech', title: 'Desk setup days', detail: 'Sample 5% offer on selected electronics', category: 'Electronics', code: 'DEMO-DESK', endsAt: recent(-2) },
];
