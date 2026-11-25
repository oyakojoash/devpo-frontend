import ProductAPI from '../api/productApi';

const PRODUCTS_PER_PAGE = 20;

const getVendorId = (product) => {
  const vendor = product?.vendorId;
  if (vendor && typeof vendor === 'object') {
    return vendor._id ?? vendor.id ?? '';
  }
  return vendor ?? '';
};

// Reuse the customer catalog endpoint and its existing pagination contract.
export async function getProductsForVendor(vendorIds, { signal, search } = {}) {
  const firstResponse = await ProductAPI.get('/api/products', {
    params: { page: 1, limit: PRODUCTS_PER_PAGE, ...(search ? { search } : {}) },
    signal,
    withCredentials: false,
  });

  const firstData = firstResponse?.data;

  console.log('[CATALOG DEBUG] Axios response:', firstResponse.config.url);
console.log('[CATALOG DEBUG] Axios params:', firstResponse.config.params);
console.log('[CATALOG DEBUG] Axios status:', firstResponse.status);
console.log('[CATALOG DEBUG] Raw response:', firstData);
  if (!Array.isArray(firstData?.products)) {
    throw new Error('The product catalog returned an unexpected response.');
  }

  const products = [...firstData.products];
  const totalPages = Math.max(1, Math.floor(Number(firstData.totalPages) || 1));

  for (let page = 2; page <= totalPages; page += 1) {
    const response = await ProductAPI.get('/api/products', {
      params: { page, limit: PRODUCTS_PER_PAGE, ...(search ? { search } : {}) },
      signal,
    });
    if (!Array.isArray(response?.data?.products)) {
      throw new Error('The product catalog returned an unexpected response.');
    }
    products.push(...response.data.products);
  }

  if (!Array.isArray(vendorIds) || vendorIds.length === 0) return products;

  const allowedVendorIds = new Set(vendorIds.map(String));
  return products.filter((product) => allowedVendorIds.has(String(getVendorId(product))));
}
