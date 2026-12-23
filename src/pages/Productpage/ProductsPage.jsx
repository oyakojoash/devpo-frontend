import logger from '../../utils/logger';
// src/pages/ProductsPage/ProductsPage.jsx
import React, { useState, useEffect, useContext } from "react";
import Product from "../../components/product/product";
import { CartContext } from "../../context/CartContext";
import { getProductsForVendor } from "../../services/vendorProductService";
import ProductAPI from '../../api/productApi';
import Stories from "../../components/stories/Stories";
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getMockStore } from '../../data/mockStores';
import { useMockCustomer } from '../../context/MockCustomerContext';
import { getVendorProfile } from '../../services/vendorProfileService';
import { customerMessagingService } from '../../services/customerMessagingService';
import getFullImagePath from '../../utils/getFullImagePath';
import '../MockStorePage/MockStorePage.css';

export default function ProductsPage({ searchTerm, showStories = false }) {
  const PRODUCTS_PER_PAGE = 20;
  const { addToCart } = useContext(CartContext);

  const [products, setProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProducts() {
      setLoading(true);
      setError("");

      try {
        const catalogProducts = await getProductsForVendor(undefined, {
          search: searchTerm || "",
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        console.log('[CATALOG DEBUG] API_BASE_URL:', ProductAPI.defaults.baseURL);
console.log('[CATALOG DEBUG] Products returned:', catalogProducts.length);
console.table(
  catalogProducts.map((p) => ({
    id: p._id,
    name: p.name,
    sourceType: p.sourceType,
  }))
);
        setProducts(catalogProducts);





        console.log('[CATALOG DEBUG] Total products:', catalogProducts.length);

console.table(
  catalogProducts.map((product) => ({
    id: product._id,
    name: product.name,
    sourceType: product.sourceType,
    price: product.price,
  }))
);


        setTotalPages(Math.max(1, Math.ceil(catalogProducts.length / PRODUCTS_PER_PAGE)));
      } catch (productErr) {
        if (productErr.name === "CanceledError" || productErr.name === "AbortError") return;
        logger.error("[ProductsPage] Product catalog failed:", productErr);
        setError("Failed to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
    return () => controller.abort();
  }, [searchTerm]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPage]);

  const pageStart = (currentPage - 1) * PRODUCTS_PER_PAGE;
  const pageProducts = products.slice(pageStart, pageStart + PRODUCTS_PER_PAGE);

  return (
    <div className="mx-auto min-h-[60vh] w-full max-w-screen-2xl px-3 py-4 sm:px-5 sm:py-6 lg:px-8">
      {showStories && <Stories />}
      {loading && <p className="mx-auto my-6 max-w-2xl rounded-xl bg-white p-4 text-center text-sm text-gray-600 shadow-sm">⏳ Loading products...</p>}
      {error && <p className="mx-auto my-6 max-w-2xl rounded-xl bg-red-50 p-4 text-center text-sm text-red-800 ring-1 ring-red-200">{error}</p>}

      {!loading && !error && products.length === 0 && (
        <p className="mx-auto my-6 max-w-2xl rounded-xl bg-white p-4 text-center text-sm text-gray-600 shadow-sm">No products found. Try a different search term.</p>
      )}

      <div className="grid grid-cols-2 items-stretch gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4 xl:gap-5">
        {pageProducts
          .map((product) => (
            <Product
              key={product._id}
              _id={product._id}
              name={product.name}
              price={product.price}
              image={product.image}
              images={product.images}
              description={product.description}
              sourceType={product.sourceType || 'product'}
              vendorId={product.vendorId}
              seller={product.vendor}
              productType={product.productType || 'retail'}
              available={product.available !== false}
              purchasable={product.purchasable !== false}
              addToCart={addToCart}

            />
          ))}
      </div>

      {totalPages > 1 && (
        <div className="my-8 flex items-center justify-center gap-3 text-sm text-gray-700">
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            className="min-h-11 rounded-lg bg-[#232F3E] px-4 py-2 font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            ⬅ Prev
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="min-h-11 rounded-lg bg-[#232F3E] px-4 py-2 font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next ➡
          </button>
        </div>
      )}
    </div>
  );
}

export function MockStorePage() {
  const { storeId, vendorId } = useParams();
  const navigate = useNavigate();
  const routeStoreId = storeId || vendorId;
  const demoStore = getMockStore(routeStoreId);

  const {
    followedStoreIds,
    subscriptions,
    toggleFollow,
    toggleSubscription,
    rememberStoreProfile,
  } = useMockCustomer();

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState('');
  const [profileRetry, setProfileRetry] = useState(0);
  const [logoFailed, setLogoFailed] = useState(false);

  const [reviews, setReviews] = useState(
    () => demoStore?.reviews.map((review) => ({ ...review })) || []
  );
  const [rating, setRating] = useState('5');
  const [reviewText, setReviewText] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewNotice, setReviewNotice] = useState('');

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productsError, setProductsError] = useState('');
  const [retryProducts, setRetryProducts] = useState(0);

  const [messageLoading, setMessageLoading] = useState(false);
  const [messageError, setMessageError] = useState('');

  useEffect(() => {
    setReviews(demoStore?.reviews.map((review) => ({ ...review })) || []);
    setReviewError('');
    setReviewNotice('');
  }, [routeStoreId]);

  useEffect(() => {
    if (!routeStoreId) {
      setProfile(null);
      setProfileError('not-found');
      setProfileLoading(false);
      return undefined;
    }

    const controller = new AbortController();

    setProfile(null);
    setProfileError('');
    setProfileLoading(true);
    setProducts([]);
    setProductsError('');
    setMessageError('');

    getVendorProfile(routeStoreId, { signal: controller.signal })
      .then((vendorProfile) => {
        if (controller.signal.aborted) return;
        setProfile(vendorProfile);
        rememberStoreProfile(vendorProfile);
      })
      .catch((error) => {
        if (
          controller.signal.aborted ||
          error.name === 'CanceledError' ||
          error.name === 'AbortError'
        ) {
          return;
        }

        setProfileError(
          error.response?.status === 404 ? 'not-found' : 'request'
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setProfileLoading(false);
      });

    return () => controller.abort();
  }, [routeStoreId, profileRetry, rememberStoreProfile]);

  useEffect(() => {
    if (!profile?.id) {
      setProducts([]);
      setProductsLoading(false);
      return undefined;
    }

    const controller = new AbortController();

    setProducts([]);
    setProductsLoading(true);
    setProductsError('');



    console.log(
  '[CATALOG DEBUG] Axios base URL:',
  ProductAPI.defaults.baseURL
);


    getProductsForVendor([profile.id], { signal: controller.signal })
      .then(setProducts)
      .catch((error) => {
        if (
          error.name !== 'CanceledError' &&
          error.name !== 'AbortError'
        ) {
          setProductsError(
            'We could not load this vendor’s products. Please try again.'
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setProductsLoading(false);
      });

    return () => controller.abort();
  }, [profile?.id, retryProducts]);

  useEffect(() => setLogoFailed(false), [profile?.id, profile?.logo]);

  const handleMessageMerchant = async () => {
    const merchantId = profile?.merchantId;

    if (!/^[a-f\d]{24}$/i.test(merchantId || '')) {
      setMessageError('Messaging is unavailable for this store.');
      return;
    }

    try {
      setMessageLoading(true);
      setMessageError('');

      const result =
        await customerMessagingService.createConversation(merchantId);

      const conversationId =
        result?.conversation?._id ||
        result?.conversation?.id ||
        result?._id ||
        result?.id;

      if (!/^[a-f\d]{24}$/i.test(conversationId || '')) {
        throw new Error(
          'The conversation could not be opened. Please try again.'
        );
      }

      navigate(`/messages/${conversationId}`);
    } catch (error) {
      setMessageError(
        error.response?.data?.message ||
          error.message ||
          'Could not start a conversation. Please try again.'
      );
    } finally {
      setMessageLoading(false);
    }
  };

  if (profileLoading) {
    return (
      <main
        className="mx-auto max-w-3xl px-4 py-12 text-center text-sm text-gray-600"
        role="status"
      >
        Loading vendor profile…
      </main>
    );
  }

  if (profileError) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 text-center">
        <h1 className="text-xl font-bold">
          {profileError === 'not-found'
            ? 'Vendor not found'
            : 'Vendor details unavailable'}
        </h1>

        <p className="mt-2 text-sm text-gray-600">
          {profileError === 'not-found'
            ? 'No public Dvepo vendor matches this ID.'
            : 'We could not load this vendor profile.'}
        </p>

        {profileError !== 'not-found' && (
          <button
            type="button"
            className="mt-4 rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white"
            onClick={() => setProfileRetry((attempt) => attempt + 1)}
          >
            Retry
          </button>
        )}

        <Link
          className="mt-4 inline-block text-orange-800 underline"
          to="/trending"
        >
          Return to discovery
        </Link>
      </main>
    );
  }

  const followed = followedStoreIds.includes(profile.id);
  const subscription = subscriptions.find(
    (record) => record.storeId === profile.id
  );

  const ratingTotal =
    (demoStore?.rating || 0) * (demoStore?.reviewCount || 0) +
    reviews
      .slice(demoStore?.reviews.length || 0)
      .reduce((sum, review) => sum + review.rating, 0);

  const ratingCount =
    (demoStore?.reviewCount || 0) +
    Math.max(0, reviews.length - (demoStore?.reviews.length || 0));

  const averageRating = ratingCount
    ? (ratingTotal / ratingCount).toFixed(1)
    : '0.0';

  const initials = profile.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const submitReview = (event) => {
    event.preventDefault();

    if (reviewText.trim().length < 10) {
      setReviewError(
        'Please write at least 10 characters for this sample review.'
      );
      return;
    }

    setReviews((current) => [
      ...current,
      {
        id: `local-review-${Date.now()}`,
        author: 'Demo shopper',
        rating: Number(rating),
        text: reviewText.trim(),
        date: 'Just now · local demo',
      },
    ]);

    setReviewText('');
    setReviewError('');
    setReviewNotice(
      'Your sample review is shown on this page only. It was not published.'
    );
  };

  return (
    <main className="mock-store-page mx-auto w-full max-w-screen-2xl px-3 py-5 sm:px-5 sm:py-8 lg:px-8">
      <div className="mock-store-cover">
        <span>Dvepo vendor</span>
      </div>

      <header className="mock-store-header">
        {profile.logo && !logoFailed ? (
          <img
            className="mock-store-logo"
            src={getFullImagePath(profile.logo, '')}
            alt={`${profile.name} logo`}
            onError={() => setLogoFailed(true)}
          />
        ) : (
          <span
            className="mock-store-logo mock-store-logo-placeholder"
            aria-label={`${profile.name} has no available logo`}
          >
            {initials}
          </span>
        )}

        <div className="mock-store-title">
          <h1>{profile.name}</h1>
          <p>{profile.description}</p>
        </div>

        <div className="mock-store-actions">
          <button
            type="button"
            className="mock-store-message"
            onClick={handleMessageMerchant}
            disabled={
              messageLoading ||
              !/^[a-f\d]{24}$/i.test(profile?.merchantId || '')
            }
            aria-describedby="mock-store-messaging-note"
          >
            {messageLoading ? 'Opening conversation…' : 'Message Merchant'}
          </button>

          <button
            type="button"
            className={`mock-store-follow ${
              followed ? 'following' : ''
            } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500`}
            aria-pressed={followed}
            aria-label={
              followed
                ? `Unfollow ${profile.name} in this demo`
                : `Follow ${profile.name} in this demo`
            }
            onClick={() => toggleFollow(profile.id)}
          >
            {followed ? 'Following · demo' : 'Follow Store · demo'}
          </button>

          <button
            type="button"
            className="mock-store-subscribe focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
            aria-pressed={Boolean(subscription)}
            onClick={() => toggleSubscription(profile.id)}
          >
            {subscription ? 'Subscribed · demo' : 'Subscribe · demo'}
          </button>
        </div>
      </header>

      <p className="mock-store-note" id="mock-store-messaging-note">
        Vendor name, description, logo, and products are loaded from Dvepo.
        Messaging is available for stores linked to a Merchant account. Follow
        and subscription controls are local demo state only; subscription does
        not represent a payment or entitlement.
      </p>

      {messageError && (
        <p className="mock-store-note" role="alert">
          {messageError}
        </p>
      )}

      {demoStore && (
        <section
          className="mock-store-section mock-store-promotions"
          aria-labelledby="store-promotions-title"
        >
          <div className="mock-store-section-heading">
            <div>
              <span>Unassociated demo content</span>
              <h2 id="store-promotions-title">
                Sample Stories &amp; promotions
              </h2>
            </div>
            <a href="#store-products">Browse products ↓</a>
          </div>

          <p className="mock-store-demo-disclaimer">
            These fictional samples are not published by or associated with{' '}
            {profile.name}.
          </p>

          <div className="mock-store-promo-grid">
            {demoStore.promotions.map((promotion) => (
              <p key={promotion}>✦ {promotion}</p>
            ))}
          </div>

        </section>
      )}

      <section className="mock-store-section" aria-label={`${profile.name} Stories`}>
        <Stories merchantId={profile.merchantId} merchantName={profile.name} />
      </section>

      <section
        className="mock-store-section"
        id="store-products"
        aria-labelledby="store-products-title"
      >
        <div className="mock-store-section-heading">
          <div>
            <span>Product catalog</span>
            <h2 id="store-products-title">Products</h2>
          </div>
          <span className="mock-store-price-note">
            Prices and listings from the catalog
          </span>
        </div>

        {productsLoading && (
          <p className="mock-store-products-state" role="status">
            Loading store products…
          </p>
        )}

        {!productsLoading && productsError && (
          <div className="mock-store-products-state error" role="alert">
            <p>{productsError}</p>
            <button
              type="button"
              onClick={() =>
                setRetryProducts((attempt) => attempt + 1)
              }
            >
              Retry
            </button>
          </div>
        )}

        {!productsLoading && !productsError && products.length === 0 && (
          <p className="mock-store-products-state">
            No products are currently listed for this store.
          </p>
        )}

        {!productsLoading && !productsError && products.length > 0 && (
          <div className="mock-store-product-grid">
            {products
              .filter(
                (product) =>
                  product?._id && product.name && product.price != null
              )
              .map((product) => (
                <Product
                  key={product._id}
                  _id={product._id}
                  name={product.name}
                  price={product.price}
                  image={product.image}
                  images={product.images}
                  description={product.description}
                  vendorId={product.vendorId}
                  seller={product.vendor}
                  sourceType={product.sourceType || 'product'}
                  available={product.available !== false}
                  purchasable={product.purchasable !== false}
                />
              ))}
          </div>
        )}
      </section>

      {demoStore && (
        <section className="mock-store-section" id="reviews">
          <div className="mock-store-section-heading">
            <div>
              <span>Unassociated demo content</span>
              <h2>Sample ratings &amp; reviews</h2>
            </div>

            <strong className="mock-store-rating">
              ★ {averageRating}{' '}
              <small>({ratingCount} sample)</small>
            </strong>
          </div>

          <p className="mock-store-demo-disclaimer">
            These fictional reviews and ratings do not describe or rate{' '}
            {profile.name}.
          </p>

          <div className="mock-store-reviews">
            {reviews.map((review) => (
              <article className="mock-store-review" key={review.id}>
                <div>
                  <strong>{review.author}</strong>
                  <span>
                    {'★'.repeat(review.rating)}
                    {'☆'.repeat(5 - review.rating)}
                  </span>
                </div>

                <small>{review.date}</small>
                <p>{review.text}</p>

                {review.id.startsWith('local-') && (
                  <em>Visible here only · not published</em>
                )}
              </article>
            ))}
          </div>

          <form className="mock-review-form" onSubmit={submitReview}>
            <h3>Leave a sample review</h3>
            <p>
              This updates the demo page only; it will not be sent to a store.
            </p>

            <label>
              Rating
              <select
                value={rating}
                onChange={(event) => setRating(event.target.value)}
              >
                <option value="5">5 stars</option>
                <option value="4">4 stars</option>
                <option value="3">3 stars</option>
                <option value="2">2 stars</option>
                <option value="1">1 star</option>
              </select>
            </label>

            <label>
              Your review
              <textarea
                required
                minLength={10}
                maxLength={500}
                rows="3"
                value={reviewText}
                onChange={(event) => setReviewText(event.target.value)}
                placeholder="Share a sample review (at least 10 characters)"
              />
            </label>

            {reviewError && (
              <p role="alert" className="mock-review-error">
                {reviewError}
              </p>
            )}

            {reviewNotice && (
              <p role="status" className="mock-review-success">
                {reviewNotice}
              </p>
            )}

            <button type="submit">Add demo review</button>
          </form>
        </section>
      )}

      <p className="mock-store-back">
        <Link to="/trending">← Back to discovery</Link>
      </p>
    </main>
  );
}
