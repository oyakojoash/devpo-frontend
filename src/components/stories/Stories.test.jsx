import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import Stories from './Stories';
import { storiesService } from '../../services/storiesService';

jest.mock('../../services/storiesService', () => ({
  storiesService: {
    getActiveStories: jest.fn(),
    getMerchantStories: jest.fn(),
    recordView: jest.fn(),
  },
}));

jest.mock('react-router-dom', () => ({
  Link: ({ to, children, ...props }) => <a href={to} {...props}>{children}</a>,
}), { virtual: true });

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const story = {
  id: 'story-1',
  merchantId: '0123456789abcdef01234567',
  merchantName: 'Actual Merchant',
  merchantAvatar: '',
  mediaType: 'image/jpeg',
  mediaUrl: 'https://res.cloudinary.com/demo/story.jpg',
  caption: 'A real merchant update',
  createdAt: '2026-11-05T10:00:00.000Z',
  expiresAt: '2999-01-01T00:00:00.000Z',
  viewsCount: 9,
};

beforeEach(() => {
  jest.clearAllMocks();
  storiesService.recordView.mockResolvedValue({ success: true, viewsCount: 10 });
});

function click(element) {
  act(() => element.dispatchEvent(new MouseEvent('click', { bubbles: true })));
}

test('records one view for each opening and supports reopening without render duplicates', async () => {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  storiesService.getActiveStories.mockResolvedValue({ stories: [story], nextCursor: null });
  storiesService.recordView.mockResolvedValue({ success: true, viewsCount: 10 });

  await act(async () => {
    root.render(<Stories />);
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  click(container.querySelector('[aria-label="View Actual Merchant Stories"]'));
  expect(storiesService.recordView).toHaveBeenCalledTimes(1);
  expect(container.querySelector('.story-media').getAttribute('src')).toBe(story.mediaUrl);

  click(container.querySelector('[aria-label="Close Stories"]'));
  click(container.querySelector('[aria-label="View Actual Merchant Stories"]'));
  expect(storiesService.recordView).toHaveBeenCalledTimes(2);

  act(() => root.unmount());
  container.remove();
});

test('loads merchant video stories by Merchant ObjectId and renders the backend video URL', async () => {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  storiesService.getMerchantStories.mockResolvedValue({ stories: [{ ...story, mediaType: 'video/mp4', mediaUrl: 'https://res.cloudinary.com/demo/story.mp4' }], nextCursor: null });

  await act(async () => {
    root.render(<Stories merchantId={story.merchantId} merchantName={story.merchantName} />);
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  expect(storiesService.getMerchantStories).toHaveBeenCalledWith(story.merchantId, expect.objectContaining({ signal: expect.any(AbortSignal) }));
  click(container.querySelector('[aria-label="View Actual Merchant Stories"]'));
  expect(container.querySelector('video').getAttribute('src')).toBe('https://res.cloudinary.com/demo/story.mp4');
  expect(storiesService.recordView).toHaveBeenCalledTimes(1);

  act(() => root.unmount());
  container.remove();
});
