const hoursAgo = (hours) => new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

// Demo-only records. Expiration is evaluated locally from createdAt (24 hours).
export const mockMerchants = [
  { id: 'market-lane', name: 'Market Lane', avatar: '/prod%20one/img1.jpeg' },
  { id: 'urban-home', name: 'Urban Home', avatar: '/prod%20one/img3.jpeg' },
  { id: 'the-style-edit', name: 'The Style Edit', avatar: '/prod%20one/img5.jpeg' },
  { id: 'daily-finds', name: 'Daily Finds', avatar: '/prod%20one/img7.jpeg' },
  { id: 'crafted-co', name: 'Crafted Co.', avatar: '/prod%20one/img9.jpeg' },
  { id: 'new-shop-demo', name: 'New Shop (demo)', avatar: '/prod%20one/img4.jpeg' },
];

export const mockStories = [
  { id: 'market-lane-1', merchantId: 'market-lane', createdAt: hoursAgo(2), type: 'photo', media: '/prod%20one/img1.jpeg', caption: 'Fresh finds for your home', productPath: '/products' },
  { id: 'market-lane-2', merchantId: 'market-lane', createdAt: hoursAgo(1), type: 'video', caption: 'A closer look at this week’s picks', productPath: '/products' },
  { id: 'urban-home-1', merchantId: 'urban-home', createdAt: hoursAgo(5), type: 'photo', media: '/prod%20one/img3.jpeg', caption: 'Made for everyday living' },
  { id: 'style-edit-1', merchantId: 'the-style-edit', createdAt: hoursAgo(8), type: 'photo', media: '/prod%20one/img5.jpeg', caption: 'The new season edit', productPath: '/products' },
  { id: 'daily-finds-1', merchantId: 'daily-finds', createdAt: hoursAgo(12), type: 'video', caption: 'Little things, big difference' },
  { id: 'crafted-co-1', merchantId: 'crafted-co', createdAt: hoursAgo(23), type: 'photo', media: '/prod%20one/img9.jpeg', caption: 'Thoughtfully made, just for you', productPath: '/products' },
  { id: 'expired-demo', merchantId: 'market-lane', createdAt: hoursAgo(25), type: 'photo', media: '/prod%20one/img2.jpeg', caption: 'This demo Story has expired' },
];
