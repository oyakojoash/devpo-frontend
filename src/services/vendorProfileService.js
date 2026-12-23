import API from '../api/api';

const profileRequests = new Map();

// Public marketplace profile endpoint.
export async function getVendorProfile(vendorId, { signal } = {}) {
  const response = await API.get(
    `/api/vendors/${encodeURIComponent(vendorId)}`,
    { signal }
  );

  const profile = response?.data;

  if (!profile?.id || !profile?.name) {
    throw new Error('The vendor profile returned an unexpected response.');
  }

  return {
    ...profile,
    merchantId: typeof profile.merchantId === 'string'
      ? profile.merchantId
      : String(profile.merchantId?._id || profile.merchantId?.id || ''),
  };
}

// Share in-flight storefront lookups across product cards so a catalog page
// does not request the same vendor profile repeatedly.
export function getCachedVendorProfile(vendorId) {
  const key = String(vendorId || '');
  if (!key) return Promise.resolve(null);
  if (!profileRequests.has(key)) {
    profileRequests.set(key, getVendorProfile(key).catch((error) => {
      profileRequests.delete(key);
      throw error;
    }));
  }
  return profileRequests.get(key);
}

/** Resolve the public seller profile included with Merchant products, falling
 * back to the existing Vendor profile endpoint for legacy products. */
export function getProductSellerProfile(product) {
  if (product?.sourceType === 'merchantProduct' && product?.vendor?.name) {
    return Promise.resolve({
      ...product.vendor,
      id: String(product.vendor.id || product.vendorId || ''),
      merchantId: String(product.vendor.merchantId || ''),
    });
  }

  const vendorId = product?.vendorId;
  const embeddedVendor = vendorId && typeof vendorId === 'object' && vendorId.name
    ? vendorId
    : null;
  if (embeddedVendor) return Promise.resolve(embeddedVendor);

  const resolvedId = vendorId && typeof vendorId === 'object'
    ? vendorId.id || vendorId._id
    : vendorId;
  return getCachedVendorProfile(resolvedId);
}
