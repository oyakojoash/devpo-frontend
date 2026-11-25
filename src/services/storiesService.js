import API from '../api/api';

const PAGE_SIZE = 20;
const isDevelopment = process.env.NODE_ENV === 'development';

function storiesApiDiagnostic(event, details = {}) {
  if (isDevelopment) console.debug(`[Stories API] ${event}`, details);
}

async function getStoriesPage(path, { params, signal, merchantId = null } = {}) {
  storiesApiDiagnostic('request start', {
    path,
    merchantId,
    limit: params?.limit,
    hasCursor: Boolean(params?.cursor),
  });
  let response;
  try {
    response = await API.get(path, { params, signal });
  } catch (error) {
    storiesApiDiagnostic('request rejected', {
      path,
      merchantId,
      canceled: error.name === 'CanceledError'
        || error.name === 'AbortError'
        || error.code === 'ERR_CANCELED',
      name: error.name,
      code: error.code,
      status: error.response?.status,
    });
    throw error;
  }
  storiesApiDiagnostic('request resolved', {
    path,
    merchantId,
    status: response.status,
    storiesReceived: Array.isArray(response.data?.stories) ? response.data.stories.length : null,
  });
  return response;
}

function normalizeStory(story) {
  const merchant = story?.merchant && typeof story.merchant === 'object'
    ? story.merchant
    : {};
  const merchantId = typeof story?.merchantId === 'object'
    ? story.merchantId?._id || story.merchantId?.id
    : story?.merchantId;

  return {
    ...story,
    id: String(story?.id || story?._id || ''),
    merchantId: String(merchantId || merchant.id || merchant._id || ''),
    merchantName: String(story?.merchantName || merchant.name || ''),
    merchantAvatar: String(
      story?.merchantAvatar || merchant.avatar || merchant.logo || merchant.profileImage || ''
    ),
    mediaType: String(story?.mediaType || story?.type || '').toLowerCase(),
    mediaUrl: String(story?.mediaUrl || story?.media || ''),
    createdAt: story?.createdAt,
    expiresAt: story?.expiresAt,
    viewsCount: Number.isFinite(Number(story?.viewsCount)) ? Number(story.viewsCount) : 0,
  };
}

function activeStories(stories) {
  const now = Date.now();
  return (Array.isArray(stories) ? stories : [])
    .map(normalizeStory)
    .filter((story) => {
      const expiry = new Date(story.expiresAt).getTime();
      const mediaType = story.mediaType.toLowerCase();
      const mediaPath = story.mediaUrl.split(/[?#]/)[0].toLowerCase();
      const supportedMedia = /^(image|photo|video|jpe?g|png|webp|gif|mp4|webm|image\/(jpeg|jpg|png|webp|gif)|video\/(mp4|webm))$/.test(mediaType)
        || /\.(jpe?g|png|webp|gif|mp4|webm)$/.test(mediaPath);
      return Boolean(story.id && story.merchantId && story.merchantName && story.mediaUrl)
        && supportedMedia
        && Number.isFinite(expiry)
        && expiry > now;
    });
}

function responsePage(data) {
  if (!data?.success || !Array.isArray(data.stories)) {
    throw new Error('The Stories service returned an unexpected response.');
  }
  return { stories: activeStories(data.stories), nextCursor: data.nextCursor || null };
}

export const storiesService = {
  async getActiveStories({ cursor, signal } = {}) {
    const response = await getStoriesPage('/api/stories', {
      params: { limit: PAGE_SIZE, ...(cursor ? { cursor } : {}) },
      signal,
    });
    return responsePage(response.data);
  },

  async getMerchantStories(merchantId, { cursor, signal } = {}) {
    if (!/^[a-f\d]{24}$/i.test(String(merchantId || ''))) {
      throw new Error('A valid Merchant ID is required to load merchant Stories.');
    }
    const path = `/api/stories/merchants/${encodeURIComponent(merchantId)}`;
    const response = await getStoriesPage(path, {
      params: { limit: PAGE_SIZE, ...(cursor ? { cursor } : {}) },
      signal,
      merchantId,
    });
    return responsePage(response.data);
  },

  async recordView(storyId) {
    if (!storyId) throw new Error('A valid Story ID is required to record a view.');
    const response = await API.post(
      `/api/stories/${encodeURIComponent(storyId)}/views`,
    );
    return response.data;
  },
};

export { activeStories as filterActiveStories };
