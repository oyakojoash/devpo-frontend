import React from "react";
import PropTypes from "prop-types";
import getFullImagePath from '../../utils/getFullImagePath';

/* --- Utility Helpers --- */
function safeNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function formatPrice(value) {
  return safeNumber(value).toFixed(2);
}

/* --- Cart Component --- */
export default function Cart({ cartItems, updateQuantity, removeItem }) {
  const getTotal = () => {
    const total = cartItems.reduce((sum, item) => {
      const price = safeNumber(item?.productId?.price);
      const qty = safeNumber(item?.quantity, 1);
      return sum + price * qty;
    }, 0);
    return total.toFixed(2);
  };

  return (
    <div className="mx-auto my-4 w-full max-w-4xl rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:my-6 sm:p-6">
      <h2 className="mb-5 text-center text-2xl font-bold tracking-tight text-gray-900 sm:text-left sm:text-3xl">My Cart</h2>

      {cartItems.length === 0 ? (
        <p className="my-8 rounded-lg bg-gray-50 p-6 text-center text-sm text-gray-600">Your cart is empty.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {cartItems.map((item) => {
            const product = item.productId;
            const sourceType = item.sourceType || 'product';
            const itemKey = item.cartItemId || `${sourceType}:${product?._id || item.productId}`;
            if (!product) return (
              <div key={itemKey} className="flex items-center justify-between border-b border-gray-100 pb-4">
                <p className="text-sm text-red-700">This item is no longer available.</p>
                <button className="min-h-11 rounded-lg px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50" onClick={() => removeItem(item.productId, sourceType)}>remove</button>
              </div>
            );

            return (
              <div key={itemKey} className="flex flex-col gap-4 border-b border-gray-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                  <img
                    src={getFullImagePath(product.image, '/images/fallback.jpeg')}
                    alt={product.name}
                    className="h-20 w-20 shrink-0 rounded-lg bg-gray-50 object-contain p-1 sm:h-24 sm:w-24"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = getFullImagePath('/images/fallback.jpeg');
                    }}
                  />
                  <div className="min-w-0">
                    <h4 className="break-words text-sm font-semibold text-gray-900 sm:text-base">{product.name}</h4>
                    <p className="mt-1 text-sm font-bold text-gray-700">ksh{formatPrice(product.price)}</p>
                    {item.available === false && <p className="mt-1 text-xs font-semibold text-red-700">No longer available. Remove this item to continue.</p>}
                    {item.available !== false && Number.isSafeInteger(item.availableQuantity) && item.quantity > item.availableQuantity && (
                      <p className="mt-1 text-xs font-semibold text-red-700">
                        Only {item.availableQuantity} {item.availableQuantity === 1 ? 'unit is' : 'units are'} currently available. Reduce the quantity to continue.
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <button
                    className="min-h-11 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    onClick={() =>
                      updateQuantity(product._id, safeNumber(item.quantity, 1) - 1, sourceType)
                    }
                    disabled={item.available === false || safeNumber(item.quantity, 1) <= 1}
                  >
                    reduce
                  </button>

                    <span className="min-w-6 text-center text-sm font-semibold tabular-nums text-gray-800">{safeNumber(item.quantity, 1)}</span>

                  <button
                    className="min-h-11 rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-sm font-semibold text-orange-900 transition hover:bg-orange-100"
                    onClick={() =>
                      updateQuantity(product._id, safeNumber(item.quantity, 1) + 1, sourceType)
                    }
                    disabled={item.available === false || (
                      Number.isSafeInteger(item.availableQuantity)
                      && safeNumber(item.quantity, 1) >= item.availableQuantity
                    )}
                  >
                    add
                  </button>

                  <button
                    className="min-h-11 rounded-lg px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50"
                    onClick={() => removeItem(product._id, sourceType)}
                  >
                    remove
                  </button>
                </div>
              </div>
            );
          })}

          <div className="mt-2 text-right text-lg font-extrabold text-gray-900 sm:text-xl">Total: ksh{getTotal()}</div>
        </div>
      )}
    </div>
  );
}

Cart.propTypes = {
  cartItems: PropTypes.arrayOf(
    PropTypes.shape({
      productId: PropTypes.shape({
        _id: PropTypes.string.isRequired,
        name: PropTypes.string.isRequired,
        price: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
        image: PropTypes.string,
      }),
      quantity: PropTypes.number,
    })
  ).isRequired,
  updateQuantity: PropTypes.func.isRequired,
  removeItem: PropTypes.func.isRequired,
};
