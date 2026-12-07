import logger from '../../utils/logger';

import React, { useEffect, useState, useContext } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CartContext } from '../../context/CartContext';
import { UserContext } from '../../context/UserContext';
import { getAttributionCandidate, readPendingReferral, resolveAndRecordReferral } from '../../services/affiliateAttributionService';
import API, { API_BASE_URL } from '../../api/api'
import ProductAPI, { PRODUCT_API_BASE_URL } from '../../api/productApi';
import getFullImagePath from '../../utils/getFullImagePath';
import { getCachedVendorProfile } from '../../services/vendorProfileService';

export default function ProductDetails() {
  const { id } = useParams(); 
  const location = useLocation();
  const [product, setProduct] = useState(null);
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useContext(CartContext);
  const { user, loading: userLoading } = useContext(UserContext);

  useEffect(() => {
    async function fetchProduct() {
      setLoading(true);
      setProduct(null);
      try {
        // Try Product API first
        const res = await ProductAPI.get(`/api/products/${id}`, { withCredentials: false })
        setProduct(res.data);
        if (res.data?.vendor) setVendor(res.data.vendor);
        else if (res.data?.vendorId) {
          try {
            setVendor(await getCachedVendorProfile(res.data.vendorId));
          } catch (vendorErr) {
            logger.warn('Unable to load product vendor:', vendorErr.message);
          }
        }
      } catch (productErr) {
        if (PRODUCT_API_BASE_URL === API_BASE_URL) {
          logger.warn('Failed to load product:', productErr.message);
          return;
        }
        logger.warn('Product API failed, trying central API...', productErr.message);
        try {
          // Fallback to central API
          const res = await API.get(`/api/products/${id}`);
          setProduct(res.data);
        if (res.data?.vendor) setVendor(res.data.vendor);
        else if (res.data?.vendorId) {
          try {
            setVendor(await getCachedVendorProfile(res.data.vendorId));
          } catch (vendorErr) {
            logger.warn('Unable to load product vendor:', vendorErr.message);
          }
        }
        } catch (centralErr) {
          logger.error('Both APIs failed:', centralErr);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [id]);

  useEffect(() => {
    const queryReferralCode = new URLSearchParams(location.search).get('ref');
    const pendingReferral = readPendingReferral();
    // A pending same-tab referral can survive navigation that drops the query string.
    // Its stored product ID is only used as a lookup hint; the service resolves the code again.
    const referralCode = queryReferralCode || (pendingReferral?.productId === id ? pendingReferral.referralCode : null);
    const displayedProductId = product?._id || product?.id;
    const candidate = getAttributionCandidate({
      referralCode,
      routeProductId: id,
      displayedProductId,
      customer: user,
      userLoading,
      productLoading: loading,
      productError: !product,
    });
    if (!candidate) return undefined;
    const controller = new AbortController();
    resolveAndRecordReferral({ ...candidate, signal: controller.signal })
      .catch((error) => logger.warn('Referral attribution was not recorded:', error?.response?.status || error.message));
    return () => controller.abort();
  }, [id, location.search, loading, product, user, userLoading]);

  if (loading) return <p className="px-4 py-10 text-center text-sm text-gray-600">Loading product details...</p>;
  if (!product) return <p className="px-4 py-10 text-center text-sm text-red-700">Product not found.</p>;


  const handleAddToCart = () => addToCart(product);

  return (
    <div className="mx-auto my-4 grid w-[calc(100%-1.5rem)] max-w-6xl overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm sm:my-8 sm:w-[calc(100%-2.5rem)] lg:grid-cols-2">
      {/* ✅ Product Image with redundancy */}
      <img
        src={getFullImagePath(
          product.image || (Array.isArray(product.images) ? product.images.find((image) => typeof image === 'string' && image.trim()) : ''),
          '/images/fallback.jpeg',
          product.sourceType || 'product'
        )}
        alt={product.name}
        className="mx-auto aspect-square w-full max-w-xl bg-gray-50 object-contain p-4 sm:p-6 lg:max-w-none lg:p-8"
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = getFullImagePath('/images/fallback.jpeg');
        }}
      />

      <div className="flex min-w-0 flex-col gap-4 p-5 sm:p-8">
        <h2 className="text-left text-2xl font-bold leading-tight tracking-tight text-gray-900 sm:text-3xl">{product.name}</h2>
        <p className="text-left text-2xl font-extrabold text-orange-700">ksh{Number(product.price).toFixed(2)}</p>
         <p className="text-left text-sm leading-relaxed text-gray-600 sm:text-base">{product.description}</p>


        {vendor && (
          <Link to={`/vendor/${typeof (product.vendorId || vendor.id) === 'object' ? ((product.vendorId || vendor.id)._id || (product.vendorId || vendor.id).id) : (product.vendorId || vendor.id)}`} className="flex items-center gap-3 border-t border-gray-100 pt-4 text-sm font-medium text-gray-700 hover:text-orange-700">
            <img
              src={getFullImagePath(vendor.logo, '/images/fallback.jpeg')}
              alt={vendor.name}
              className="h-10 w-10 rounded-full border border-gray-200 object-cover"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = getFullImagePath('/images/fallback.jpeg');
              }}
            />
            <span>{vendor.name}</span>
          </Link>
        )}

        {product.purchasable !== false ? <button className="mt-2 min-h-12 w-full rounded-lg bg-[#F68B1E] px-5 py-3 font-bold text-white transition hover:bg-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 sm:w-auto sm:self-start" onClick={handleAddToCart}>
          Add to Cart
        </button> : <p className="mt-2 rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-600">Purchasing is not available for this listing yet.</p>}
      </div>
    </div>
  );
}
