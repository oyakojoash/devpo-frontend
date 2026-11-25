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
