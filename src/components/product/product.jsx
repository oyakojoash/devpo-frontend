
import React, { useContext, useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FaPlus } from 'react-icons/fa';
import { CartContext } from '../../context/CartContext';
import getFullImagePath from '../../utils/getFullImagePath';
import { getProductSellerProfile } from '../../services/vendorProfileService';

export default function Product({
  _id,
  name,
  price,
  image,
  images = [],
  vendorId,
  seller,
  description,
  sourceType = 'product',
  productType = 'retail',
  available = true,
  purchasable = true,
}) {
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);
  const [store, setStore] = useState(seller || (vendorId && typeof vendorId === 'object' && vendorId.name ? vendorId : null));

  const resolvedVendorId = typeof vendorId === 'object' ? (vendorId._id || vendorId.id) : vendorId;

  useEffect(() => {
    if (seller) {
      setStore(seller);
      return undefined;
    }
    if (vendorId && typeof vendorId === 'object' && vendorId.name) {
      setStore(vendorId);
      return undefined;
    }
    setStore(null);
    if (!resolvedVendorId) return undefined;
    let active = true;
    getProductSellerProfile({ sourceType, vendorId }).then((profile) => {
      if (active) setStore(profile);
    }).catch(() => {});
    return () => { active = false; };
  }, [seller, sourceType, vendorId, resolvedVendorId]);

  // Merchant products use their images array.
  // Legacy products continue using their image field.
  const productImage =
    sourceType === 'merchantProduct'
      ? Array.isArray(images)
        ? images.find(
            (img) => typeof img === 'string' && img.trim()
          ) || ''
        : ''
      : image;

  const fallbackImage = '/images/fallback.jpeg';

  const imageUrl = getFullImagePath(
    productImage,
    fallbackImage,
    sourceType
  );

  const handleCardClick = () => {
    navigate(`/products/${_id}`);
  };

  const canAddToCart = purchasable && available;

  const handleAddToCart = () => {
    if (!canAddToCart) return;

    addToCart({
      _id,
      name,
      price,
      image: productImage,
      sourceType,
    });
  };

  return (
    <div
      className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
      onClick={handleCardClick}
    >
      <div className="relative aspect-square w-full overflow-hidden bg-gray-100">
        <img
          src={imageUrl}
          alt={name || 'Product image'}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = fallbackImage;
          }}
        />

        {/* Temporarily hidden customer stock indicator; availability still gates purchasing below. */}
        {/* {!available && (
          <span className="absolute left-2 top-2 rounded-md bg-red-600 px-2 py-1 text-xs font-semibold text-white">
            Out of stock
          </span>
        )} */}
      </div>

      <div className="flex flex-1 flex-col p-3">
        <h3 className="line-clamp-2 text-sm font-semibold text-gray-800 sm:text-base">
          {name}
        </h3>

        {description && (
          <p className="mt-1 line-clamp-2 text-xs text-gray-500 sm:text-sm">
            {description}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="text-base font-bold text-gray-900">
            KSh {Number(price).toLocaleString('en-KE')}
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleAddToCart();
            }}
            disabled={!canAddToCart}
            aria-label={`Add ${name} to cart`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#232F3E] text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            <FaPlus size={13} />
          </button>
        </div>

        {store?.name && (
          <Link
            to={`/vendor/${store.id || resolvedVendorId}`}
            onClick={(e) => e.stopPropagation()}
            className="mt-2 flex items-center gap-2 text-xs text-gray-600 hover:text-orange-700"
          >
            <img
              src={getFullImagePath(store.logo, '/images/fallback.jpeg')}
              alt=""
              loading="lazy"
              className="h-7 w-7 rounded-full border border-gray-200 object-cover"
              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = getFullImagePath('/images/fallback.jpeg'); }}
            />
            <span className="truncate">{store.name}</span>
          </Link>
        )}

        {productType && productType !== 'retail' && (
          <span className="mt-2 text-xs capitalize text-gray-500">
            {productType}
          </span>
        )}
      </div>
    </div>
  );
}
