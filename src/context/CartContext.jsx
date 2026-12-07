import logger from '../utils/logger';
import React, { createContext, useState, useEffect, useContext } from 'react';
import { UserContext } from './UserContext';
import { createLoginPath } from '../utils/authReturnPath';
import {
  getCart,
  updateCart,
  removeFromCart,
} from '../services/cartService';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [cartError, setCartError] = useState('');
  const { user, loading: userLoading } = useContext(UserContext);

  // 🛡️ Helper function to check if already on auth pages
  const isOnAuthPage = () => {
    const path = window.location.pathname;
    return path === '/login' || path === '/register' || path.includes('/login') || path.includes('/register');
  };

  const redirectToLogin = () => {
    const returnTo = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    window.location.href = createLoginPath(returnTo);
  };

  // 🔄 Load cart on mount
  useEffect(() => {
    if (userLoading) return undefined;
    let active = true;

    if (!user) {
      setCartItems([]);
      return () => { active = false; };
    }

    const fetchCart = async () => {
      const data = await getCart();
      if (!active) return;
      if (data.error) {
        setCartItems([]);
        if (!data.unauthorized) logger.error('[Cart] Failed to load cart:', data.error);
        return;
      }
      setCartItems(Array.isArray(data.items) ? data.items : []);
      setCartError('');
      logger.log('[Cart] Loaded from backend:', data.items);
    };

    fetchCart().catch((err) => {
      if (active) logger.error('[Cart] Failed to load cart:', err);
    });
    return () => { active = false; };
  }, [user, userLoading]);

  const handleCartError = async (result) => {
    const message = Number.isSafeInteger(result.availableQuantity)
      ? result.availableQuantity === 0
        ? 'This Merchant product is out of stock. Remove it from your cart to continue.'
        : `Only ${result.availableQuantity} unit${result.availableQuantity === 1 ? '' : 's'} ${result.availableQuantity === 1 ? 'is' : 'are'} currently available. Your cart was not changed.`
      : result.error;
    setCartError(message);

    if (result.status === 409) {
      const latest = await getCart();
      if (!latest.error) setCartItems(Array.isArray(latest.items) ? latest.items : []);
    }
  };

  // 🔁 Update quantity
  const updateQuantity = async (productId, newQuantity, sourceType = 'product') => {
    if (!productId || newQuantity < 1) return;

    try {
      const updated = await updateCart(productId, newQuantity, sourceType);
      if (updated.error && updated.unauthorized) {
        // ✅ Only redirect if NOT already on auth pages
        if (!isOnAuthPage()) {
          logger.warn('[Cart] Session expired during update, redirecting to login');
          redirectToLogin();
          return;
        } else {
          logger.log('[Cart] 401 during update on auth page - not redirecting');
          return;
        }
      }
      if (updated.error) {
        logger.error('[Cart] Cart update failed:', updated.error);
        await handleCartError(updated);
        return;
      }
      setCartItems(Array.isArray(updated.items) ? updated.items : []);
      setCartError('');
      logger.log('[Cart] ✅ Quantity updated');
    } catch (err) {
      logger.error('[Cart] ❌ Failed to update quantity:', err);
    }
  };

  // ❌ Remove from cart
  const removeItem = async (productId, sourceType = 'product') => {
    if (!productId) return;

    try {
      const updated = await removeFromCart(productId, sourceType);
      if (updated.error && updated.unauthorized) {
        // ✅ Only redirect if NOT already on auth pages
        if (!isOnAuthPage()) {
          logger.warn('[Cart] Session expired during remove, redirecting to login');
          redirectToLogin();
          return;
        } else {
          logger.log('[Cart] 401 during remove on auth page - not redirecting');
          return;
        }
      }
      if (updated.error) {
        logger.error('[Cart] Cart update failed:', updated.error);
        await handleCartError(updated);
        return;
      }
      setCartItems(Array.isArray(updated.items) ? updated.items : []);
      setCartError('');
      logger.log('[Cart] ✅ Item removed');
    } catch (err) {
      logger.error('[Cart] ❌ Failed to remove item:', err);
    }
  };

  // ➕ Add to cart or increase quantity
  const addToCart = async (product) => {
    const sourceType = product?.sourceType || 'product';
    const publicId = product?._id || product?.id;
    const productId = sourceType === 'merchantProduct' && typeof publicId === 'string' && publicId.startsWith('mp_')
      ? publicId.slice(3)
      : publicId;
    if (!productId) {
      logger.error('[addToCart] ❌ Invalid product:', product);
      return;
    }

    const existing = cartItems.find(
      (item) => (item?.sourceType || 'product') === sourceType
        && String(item?.productId?._id || item?.productId) === String(publicId)
    );

    const newQuantity = existing ? existing.quantity + 1 : 1;
    if (existing && Number.isSafeInteger(existing.availableQuantity) && newQuantity > existing.availableQuantity) {
      setCartError(existing.availableQuantity === 0
        ? 'This Merchant product is out of stock. Remove it from your cart to continue.'
        : `Only ${existing.availableQuantity} unit${existing.availableQuantity === 1 ? '' : 's'} available.`);
      return;
    }

    try {
      const updated = await updateCart(productId, newQuantity, sourceType);
      if (updated.error && updated.unauthorized) {
        // ✅ Only redirect if NOT already on auth pages
        if (!isOnAuthPage()) {
          logger.warn('[Cart] Session expired during add, redirecting to login');
          redirectToLogin();
          return;
        } else {
          logger.log('[Cart] 401 during add on auth page - not redirecting');
          return;
        }
      }
      if (updated.error) {
        logger.error('[Cart] Cart update failed:', updated.error);
        await handleCartError(updated);
        return;
      }
      setCartItems(Array.isArray(updated.items) ? updated.items : []);
      setCartError('');
      logger.log('[Cart] ✅ Product added/updated');
    } catch (err) {
      logger.error('[Cart] ❌ Failed to add/update:', err);
    }
  };

  // ✅ Check before adding
  const checkAndAddToCart = async (product) => {
    const productId = product?._id || product?.id;
    const exists = cartItems.some(
      (item) => item?.productId?._id === productId
    );

    if (!exists) {
      logger.log('[Cart] Item not in cart. Adding...');
      await addToCart(product);
    } else {
      logger.log('[Cart] Item already in cart. Skipping...');
    }
  };
  // 🧹 Clear the entire cart
const clearCart = () => {
  setCartItems([]);
  setCartError('');
  logger.log('[Cart] 🧹 Cart cleared');
};


  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartError,
        setCartItems,
        updateQuantity,
        removeItem,
        addToCart,
        checkAndAddToCart,
        clearCart,
        clearCartError: () => setCartError(''),
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
