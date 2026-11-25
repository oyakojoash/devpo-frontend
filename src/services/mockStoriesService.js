import { mockMerchants, mockStories } from '../data/mockStories';

const STORY_LIFETIME_MS = 24 * 60 * 60 * 1000;

// Local-only source. This service intentionally performs no network requests.
export function getActiveMockStories(now = Date.now()) {
  return mockMerchants.map((merchant) => ({
    ...merchant,
    stories: mockStories.filter((story) => {
      const createdAt = new Date(story.createdAt).getTime();
      const age = now - createdAt;
      const hasUsableMedia = story.type === 'video' || (story.type === 'photo' && Boolean(story.media));
      return story.merchantId === merchant.id
        && Boolean(story.id)
        && Number.isFinite(createdAt)
        && age >= 0
        && age < STORY_LIFETIME_MS
        && hasUsableMedia;
    }),
  }));
}
