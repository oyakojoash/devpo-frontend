import { mockTrendingMerchants, mockTrendingProducts, mockTrendingPromotions } from '../data/mockTrending';

// Returns local examples only. No live popularity, inventory, or promotion data is read.
export function getMockTrendingData() {
  return {
    products: mockTrendingProducts.map((product) => ({ ...product })),
    merchants: mockTrendingMerchants.map((merchant) => ({ ...merchant })),
    promotions: mockTrendingPromotions.map((promotion) => ({ ...promotion })),
  };
}
