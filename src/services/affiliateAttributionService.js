import API from '../api/api';

export const PENDING_REFERRAL_KEY = 'dvepo:pending-affiliate-referral';
const COMPLETED_PREFIX = 'dvepo:completed-affiliate-attribution:';
const inFlightByCustomerProduct = new Map();
const completedInMemory = new Map();
function defaultStorage() {
  try { return window.sessionStorage; } catch { return null; }
}

export function isReferralCode(value) {
  return typeof value === 'string' && /^P-[A-Za-z0-9_-]{16}$/.test(value);
}

export function isStorefrontProductId(value) {
  return typeof value === 'string' && /^mp_[0-9a-fA-F]{24}$/.test(value);
}

export function getAttributionCandidate({ referralCode, routeProductId, displayedProductId, customer, userLoading, productLoading, productError }) {
  if (userLoading || productLoading || productError || !customer?._id || !isReferralCode(referralCode) ||
      !isStorefrontProductId(routeProductId) || routeProductId !== displayedProductId) return null;
  return { referralCode, routeProductId, displayedProductId, customerId: String(customer._id) };
}

export function readPendingReferral(storage = defaultStorage()) {
  if (!storage) return null;
  try {
    const raw = storage.getItem(PENDING_REFERRAL_KEY);
    if (!raw) return null;
    const pending = JSON.parse(raw);
    if (!pending || typeof pending !== 'object' || Array.isArray(pending) ||
        Object.keys(pending).length !== 2 || !isReferralCode(pending.referralCode) ||
        !isStorefrontProductId(pending.productId)) return null;
    return { referralCode: pending.referralCode, productId: pending.productId };
  } catch {
    return null;
  }
}

export function storePendingReferral(referralCode, productId, storage = defaultStorage()) {
  if (!isReferralCode(referralCode) || !isStorefrontProductId(productId)) return false;
  if (!storage) return false;
  try {
    storage.setItem(PENDING_REFERRAL_KEY, JSON.stringify({ referralCode, productId }));
    return true;
  } catch {
    return false;
  }
}

export function clearPendingReferral(referralCode, productId, storage = defaultStorage()) {
  if (!storage) return false;
  const pending = readPendingReferral(storage);
  if (!pending || pending.referralCode !== referralCode || pending.productId !== productId) return false;
  try {
    storage.removeItem(PENDING_REFERRAL_KEY);
    return true;
  } catch {
    return false;
  }
}

function completedKey(customerId, productId, referralCode) {
  return `${COMPLETED_PREFIX}${encodeURIComponent(customerId)}:${productId}:${referralCode}`;
}

function isCompleted(key, storage) {
  try { return storage.getItem(key) === '1' || completedInMemory.has(key); }
  catch { return completedInMemory.has(key); }
}

function markCompleted(key, storage) {
  completedInMemory.set(key, true);
  try { storage.setItem(key, '1'); } catch { /* Keep the in-memory Strict Mode guard. */ }
}

function clearIfInvalidReferral(error, referralCode, productId, storage) {
  if ([400, 404, 409].includes(error?.response?.status)) clearPendingReferral(referralCode, productId, storage);
}

export async function resolveAndRecordReferral({
  referralCode,
  routeProductId,
  displayedProductId,
  customerId,
  storage = defaultStorage(),
  signal,
}) {
  if (!storage || !isReferralCode(referralCode) || !isStorefrontProductId(routeProductId) ||
      routeProductId !== displayedProductId || typeof customerId !== 'string' || !customerId) return { status: 'not-ready' };

  const pending = readPendingReferral(storage);
  // A valid stored pair is necessary, but its product ID is confirmed again
  // against the resolver before it is ever submitted.
  let resolvedProductId;
  try {
    const { data } = await API.get(`/api/affiliate/referrals/${encodeURIComponent(referralCode)}`, { withCredentials: false, signal });
    resolvedProductId = data?.productId;
  } catch (error) {
    clearIfInvalidReferral(error, referralCode, pending?.productId, storage);
    throw error;
  }
  if (!isStorefrontProductId(resolvedProductId) || resolvedProductId !== routeProductId) return { status: 'product-mismatch' };

  storePendingReferral(referralCode, resolvedProductId, storage);
  const scope = `${customerId}:${resolvedProductId}`;
  const successKey = completedKey(customerId, resolvedProductId, referralCode);
  const previous = inFlightByCustomerProduct.get(scope);
  if (previous?.referralCode === referralCode) return previous.promise;
  const request = Promise.resolve(previous?.promise).catch(() => {}).then(async () => {
    if (isCompleted(successKey, storage)) {
      clearPendingReferral(referralCode, resolvedProductId, storage);
      return { status: 'already-recorded' };
    }
    try {
      const response = await API.post('/api/affiliate/attribution', { referralCode });
      const attributedProductId = response?.data?.attribution?.productId;
      if (response?.status !== 201 || attributedProductId !== resolvedProductId.slice(3)) {
        throw new Error('Referral attribution response did not match the resolved product.');
      }
      markCompleted(successKey, storage);
      clearPendingReferral(referralCode, resolvedProductId, storage);
      return { status: 'recorded' };
    } catch (error) {
      clearIfInvalidReferral(error, referralCode, resolvedProductId, storage);
      throw error;
    }
  });
  inFlightByCustomerProduct.set(scope, { referralCode, promise: request });
  const cleanup = () => { if (inFlightByCustomerProduct.get(scope)?.promise === request) inFlightByCustomerProduct.delete(scope); };
  request.then(cleanup, cleanup);
  return request;
}
