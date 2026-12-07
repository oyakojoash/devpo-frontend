const APP_ORIGIN = 'https://dvepo.invalid';

export function safeInternalReturnPath(value, fallback = '/account') {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || /[\\\u0000-\u001f]/.test(value)) {
    return fallback;
  }
  try {
    const destination = new URL(value, APP_ORIGIN);
    if (destination.origin !== APP_ORIGIN || destination.pathname === '/login' || destination.pathname.startsWith('/login/')) {
      return fallback;
    }
    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return fallback;
  }
}

export function createLoginPath(currentPath) {
  const returnTo = safeInternalReturnPath(currentPath);
  return `/login?returnTo=${encodeURIComponent(returnTo)}`;
}

export function getLoginReturnTo(search) {
  return safeInternalReturnPath(new URLSearchParams(search).get('returnTo'));
}
