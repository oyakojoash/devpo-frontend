import { createLocalMessage } from './mockMessagingService';
import { getMockTrendingData } from './mockTrendingService';
import { getActiveMockStories } from './mockStoriesService';
import { mockMerchants } from '../data/mockStories';

describe('local mock feature services', () => {
  test('new messages are returned in local state shape without replacing prior messages', () => {
    const original = { id: 'demo', updatedAt: 'old', messages: [{ id: 'first', text: 'Hello' }] };
    const next = createLocalMessage(original, 'Sample reply');

    expect(next.messages).toHaveLength(2);
    expect(next.messages[1]).toMatchObject({ sender: 'customer', text: 'Sample reply', status: 'read' });
    expect(original.messages).toHaveLength(1);
  });

  test('trending rankings and recommendations come from sample data', () => {
    const data = getMockTrendingData();

    expect(data.products.length).toBeGreaterThan(0);
    expect(data.products[0]).toHaveProperty('popularity');
    expect(data.merchants.length).toBeGreaterThan(0);
    expect(data.promotions.every((promotion) => promotion.code.startsWith('DEMO-'))).toBe(true);
  });

  test('Stories service filters records using the local 24-hour window', () => {
    const active = getActiveMockStories(Date.now());

    expect(active.length).toBeGreaterThan(0);
    expect(active.flatMap((merchant) => merchant.stories).some((story) => story.id === 'expired-demo')).toBe(false);
    expect(active.find((merchant) => merchant.id === 'new-shop-demo')?.stories).toEqual([]);
    expect(mockMerchants).toHaveLength(6);
    expect(active.filter((merchant) => merchant.stories.length > 0).length).toBeGreaterThanOrEqual(4);
    expect(active.flatMap((merchant) => merchant.stories).filter((story) => story.type === 'photo').every((story) => story.media)).toBe(true);
  });
});
