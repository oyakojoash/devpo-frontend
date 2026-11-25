import API from '../api/api';
import { storiesService } from './storiesService';

jest.mock('../api/api', () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn() },
}));

const merchantId = '0123456789abcdef01234567';

beforeEach(() => jest.clearAllMocks());

test('loads and filters the active customer feed using the configured API client', async () => {
  API.get.mockResolvedValue({ data: {
    success: true,
    nextCursor: 'next-page',
    stories: [
      { id: 'active', merchantId, merchantName: 'Actual Merchant', mediaType: 'image/jpeg', mediaUrl: 'https://res.cloudinary.com/demo/image.jpg', createdAt: '2026-10-01T10:00:00.000Z', expiresAt: '2999-01-01T00:00:00.000Z', viewsCount: 4 },
      { id: 'expired', merchantId, merchantName: 'Actual Merchant', mediaType: 'image/jpeg', mediaUrl: 'https://res.cloudinary.com/demo/old.jpg', expiresAt: '2000-01-01T00:00:00.000Z' },
    ],
  } });

  const page = await storiesService.getActiveStories({ cursor: 'cursor-1' });

  expect(API.get).toHaveBeenCalledWith('/api/stories', {
    params: { limit: 20, cursor: 'cursor-1' },
    signal: undefined,
  });
  expect(page.nextCursor).toBe('next-page');
  expect(page.stories.map((story) => story.id)).toEqual(['active']);
  expect(page.stories[0].viewsCount).toBe(4);
});

test('requests merchant Stories only with a Merchant ObjectId and records views', async () => {
  API.get.mockResolvedValue({ data: { success: true, stories: [], nextCursor: null } });
  API.post.mockResolvedValue({ data: { success: true, viewsCount: 1 } });

  await storiesService.getMerchantStories(merchantId);
  await expect(storiesService.getMerchantStories('legacy-vendor-id')).rejects.toThrow('valid Merchant ID');
  const result = await storiesService.recordView('story-123');

  expect(API.get).toHaveBeenCalledWith(`/api/stories/merchants/${merchantId}`, {
    params: { limit: 20 },
    signal: undefined,
  });
  expect(API.post).toHaveBeenCalledTimes(1);
  expect(API.post).toHaveBeenCalledWith('/api/stories/story-123/views');
  expect(result.viewsCount).toBe(1);
});
