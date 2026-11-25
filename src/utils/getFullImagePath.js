import { API_BASE_URL } from '../api/api';

function encodePathSegments(path) {
  return path.split('/').map((segment) => {
    try {
      return encodeURIComponent(decodeURIComponent(segment));
    } catch (_error) {
      return encodeURIComponent(segment);
    }
  }).join('/');
}

export default function getFullImagePath(relativePath, fallback = '/images/fallback.jpeg', sourceType = 'product') {
  const value = typeof relativePath === 'string' && relativePath.trim()
    ? relativePath.trim()
    : fallback;

  if (/^(?:https?:)?\/\//i.test(value)) return value;

  const baseUrl = API_BASE_URL.replace(/\/+$/, '');
  const path = value.replace(/^\/+/, '');
  const encodedPath = encodePathSegments(path);

  if (sourceType === 'merchantProduct') {
    if (path === 'images' || path.startsWith('images/') || path === 'api/images' || path.startsWith('api/images/')) {
      return `${baseUrl}/${encodedPath}`;
    }

    // Merchant image references belong to backend storage, even when the
    // reference is a rooted or nested path rather than a bare upload filename.
    if (path.includes('/')) return `${baseUrl}/images/${encodedPath}`;
    return `${baseUrl}/api/images/${encodePathSegments(path)}`;
  }

  if (path === 'images' || path.startsWith('images/') || path === 'api/images' || path.startsWith('api/images/')) {
    return `${baseUrl}/${encodedPath}`;
  }

  // Rooted paths outside the backend's image routes belong to the frontend's
  // public directory and must stay on the current frontend origin.
  if (value.startsWith('/')) return `/${encodedPath}`;

  if (path.includes('/')) return `${baseUrl}/images/${encodedPath}`;

  return `${baseUrl}/api/images/${encodePathSegments(path)}`;
}
