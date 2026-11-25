// Fictional storefronts used only by the customer demo pages.
export const mockStores = [
  {
    id: 'market-lane', name: 'Market Lane', initials: 'ML', logo: '/prod%20one/img1.jpeg', cover: '/prod%20one/img8.jpeg', color: '#c46a43',
    description: 'Useful everyday finds and thoughtful home pieces, collected in one friendly demo shop.', categories: ['Home', 'Everyday finds'], location: 'Westlands, Nairobi', rating: 4.8, reviewCount: 126,
    promotions: ['Sample offer: 10% off selected home accents · demo only'],
    reviews: [{ id: 'ml-review-1', author: 'Demo shopper', rating: 5, text: 'A lovely sample storefront with useful finds.', date: 'Recently' }, { id: 'ml-review-2', author: 'Demo shopper', rating: 4, text: 'Clear details and a pleasant shopping experience.', date: 'This month' }],
  },
  {
    id: 'urban-home', name: 'Urban Home', initials: 'UH', logo: '/prod%20one/img3.jpeg', cover: '/prod%20one/img7.jpeg', color: '#597a91',
    description: 'Comfortable accents and simple ideas for making everyday spaces feel like home.', categories: ['Home', 'Decor'], location: 'Kilimani, Nairobi', rating: 4.7, reviewCount: 94,
    promotions: ['Sample offer: refresh your space · demo promotion'],
    reviews: [{ id: 'uh-review-1', author: 'Demo shopper', rating: 5, text: 'Warm, inviting sample collection.', date: 'Recently' }, { id: 'uh-review-2', author: 'Demo shopper', rating: 4, text: 'Found a few ideas for my desk setup.', date: 'This month' }],
  },
  {
    id: 'the-style-edit', name: 'The Style Edit', initials: 'SE', logo: '/prod%20one/img5.jpeg', cover: '/prod%20one/img2.jpeg', color: '#927196',
    description: 'Easy style staples and little finishing touches from a fictional local boutique.', categories: ['Style', 'Accessories'], location: 'Lavington, Nairobi', rating: 4.9, reviewCount: 78,
    promotions: ['Sample offer: weekend style edit · demo promotion'],
    reviews: [{ id: 'se-review-1', author: 'Demo shopper', rating: 5, text: 'A fun and well-curated demo edit.', date: 'Recently' }, { id: 'se-review-2', author: 'Demo shopper', rating: 5, text: 'Nice sample accessories and styling ideas.', date: 'This month' }],
  },
  {
    id: 'daily-finds', name: 'Daily Finds', initials: 'DF', logo: '/prod%20one/img7.jpeg', cover: '/prod%20one/img4.jpeg', color: '#527d67',
    description: 'Practical sample picks for work, home, and the little routines in between.', categories: ['Electronics', 'Everyday finds'], location: 'Ngara, Nairobi', rating: 4.6, reviewCount: 42,
    promotions: ['Sample offer: desk setup days · demo promotion'],
    reviews: [{ id: 'df-review-1', author: 'Demo shopper', rating: 5, text: 'Useful ideas in this local demo shop.', date: 'Recently' }],
  },
  {
    id: 'crafted-co', name: 'Crafted Co.', initials: 'CC', logo: '/prod%20one/img9.jpeg', cover: '/prod%20one/img6.jpeg', color: '#986d4f',
    description: 'Thoughtful textures and small-batch inspired pieces in this sample storefront.', categories: ['Home', 'Craft'], location: 'Karen, Nairobi', rating: 4.8, reviewCount: 35,
    promotions: ['Sample offer: crafted for your home · demo promotion'],
    reviews: [{ id: 'cc-review-1', author: 'Demo shopper', rating: 5, text: 'A charming example of a craft-focused shop.', date: 'Recently' }],
  },
];

// Existing product links use legacy vendor IDs. Resolve them to the same
// canonical demo stores so old /vendor/:vendorId links keep working locally.
const legacyVendorStoreIds = {
  vendor1: 'the-style-edit',
  vendor2: 'daily-finds',
  vendor3: 'market-lane',
};

export const getMockStore = (storeId) => {
  const canonicalId = legacyVendorStoreIds[storeId] || storeId;
  return mockStores.find((store) => store.id === canonicalId);
};

