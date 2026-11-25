const STORAGE_KEY = 'dvepo.checkoutAttempt.v1';
let inMemoryAttempt = null;

function canonicalAttempt(orderData) {
  const quantities = new Map();
  for (const item of orderData.products || []) {
    const productId = String(item.productId || '').toLowerCase();
    const sourceType = item.sourceType || 'product';
    const identity = sourceType + ':' + productId;
    quantities.set(identity, {
      productId,
      sourceType,
      quantity: (quantities.get(identity)?.quantity || 0) + Number(item.quantity),
    });
  }
  const products = [...quantities.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([, product]) => product);
  const userInfo = {
    name: String(orderData.userInfo?.name || '').trim(),
    email: String(orderData.userInfo?.email || '').trim(),
    phone: String(orderData.userInfo?.phone || '').trim(),
  };
  const attempt = { products, userInfo };
  if (orderData.shippingAddress) {
    attempt.shippingAddress = Object.fromEntries(
      ['recipient', 'phone', 'county', 'town', 'area', 'building', 'instructions']
        .map((field) => [field, String(orderData.shippingAddress[field] || '').trim()])
    );
  }
  return JSON.stringify(attempt);
}

export function getCheckoutAttemptSignature(orderData) {
  return canonicalAttempt(orderData);
}

async function fingerprint(value, cryptoApi) {
  if (!cryptoApi?.subtle?.digest) return null;
  const bytes = typeof TextEncoder !== 'undefined'
    ? new TextEncoder().encode(value)
    : Uint8Array.from(unescape(encodeURIComponent(value)), (character) => character.charCodeAt(0));
  const digest = await cryptoApi.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function makeKey(cryptoApi) {
  if (cryptoApi?.randomUUID) return cryptoApi.randomUUID();
  if (cryptoApi?.getRandomValues) {
    const bytes = cryptoApi.getRandomValues(new Uint8Array(16));
    return [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  }
  throw new Error('Secure random generation is unavailable for checkout');
}

function getSessionStorage() {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export async function getCheckoutAttemptKey(orderData) {
  const source = canonicalAttempt(orderData);
  const cryptoApi = globalThis.crypto;
  const hash = await fingerprint(source, cryptoApi);
  const attemptFingerprint = hash || source;
  const storage = hash ? getSessionStorage() : null;

  if (inMemoryAttempt?.fingerprint === attemptFingerprint) return inMemoryAttempt.key;

  if (storage) {
    try {
      const stored = JSON.parse(storage.getItem(STORAGE_KEY) || 'null');
      if (stored?.key && stored.fingerprint === attemptFingerprint) {
        inMemoryAttempt = { key: stored.key, fingerprint: attemptFingerprint };
        return stored.key;
      }
    } catch {
      // A blocked or malformed session entry should not prevent checkout.
    }
  }

  const key = makeKey(cryptoApi);
  inMemoryAttempt = { key, fingerprint: attemptFingerprint };
  if (storage) {
    try {
      // Store only a random key and one-way fingerprint, never contact details.
      storage.setItem(STORAGE_KEY, JSON.stringify({ key, fingerprint: attemptFingerprint }));
    } catch {
      // In-memory retries still reuse the key when session storage is unavailable.
    }
  }
  return key;
}

export function clearCheckoutAttempt() {
  inMemoryAttempt = null;
  const storage = getSessionStorage();
  try {
    storage?.removeItem(STORAGE_KEY);
  } catch {
    // Session storage may be unavailable in restricted browser contexts.
  }
}
