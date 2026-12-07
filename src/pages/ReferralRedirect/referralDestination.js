export function referralDestination(productId, referralCode) {
  if (typeof productId !== 'string' || !/^mp_[0-9a-fA-F]{24}$/.test(productId)) {
    throw new Error('This product is unavailable.');
  }
  return `/products/${encodeURIComponent(productId)}?ref=${encodeURIComponent(referralCode)}`;
}
