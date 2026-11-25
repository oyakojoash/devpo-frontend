import logger from '../../utils/logger';


import React, { useContext, useState } from 'react';
import { CartContext } from '../../context/CartContext';
import { useNavigate } from 'react-router-dom';
import { placeOrder } from '../../services/orderService';
import {
  clearCheckoutAttempt,
  getCheckoutAttemptKey,
  getCheckoutAttemptSignature,
} from '../../services/checkoutAttempt';

export default function CheckoutPage() {
  const { cartItems, clearCart } = useContext(CartContext);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // ✅ New state for user info
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState({ recipient: '', phone: '', county: '', town: '', area: '', building: '', instructions: '' });
  const [checkoutError, setCheckoutError] = useState('');
  const [canStartNewAttempt, setCanStartNewAttempt] = useState(false);
  const [retryingCleanup, setRetryingCleanup] = useState(false);
  const [createdOrderSignature, setCreatedOrderSignature] = useState(null);

  // Prepare products
  const products = cartItems.map(item => ({
    productId: item.productId?._id || item.productId,
    sourceType: item.sourceType || 'product',
    name: item.productId?.name,
    price: item.productId?.price,
    quantity: item.quantity,
  }));

  // Calculate total price
  const totalPrice = products.reduce(
    (sum, item) => sum + (item.price ?? 0) * item.quantity,
    0
  );

  const handlePlaceOrder = async () => {
    if (loading) return;
    if (!name.trim()) {
      alert('Name is required');
      return;
    }
    if (['recipient', 'phone', 'county', 'town', 'area', 'building'].some((field) => !shippingAddress[field].trim())) {
      setCheckoutError('Complete the recipient and delivery address fields to continue.');
      return;
    }
    if (cartItems.length === 0) return;
    const unavailableItem = cartItems.find((item) =>
      item.available === false
      || (Number.isSafeInteger(item.availableQuantity) && item.quantity > item.availableQuantity)
    );
    if (unavailableItem) {
      const message = Number.isSafeInteger(unavailableItem.availableQuantity)
        ? unavailableItem.availableQuantity === 0
          ? 'A Merchant product in your cart is out of stock. Return to your cart to remove it.'
          : 'Only ' + unavailableItem.availableQuantity + ' unit' + (unavailableItem.availableQuantity === 1 ? ' is' : 's are') + ' available for a Merchant product. Reduce the quantity in your cart before checkout.'
        : 'A product in your cart is no longer available. Return to your cart to remove it before checkout.';
      setCheckoutError(message);
      return;
    }

    const orderData = {
      products: products.map(({ productId, sourceType, quantity }) => ({ productId, sourceType, quantity })),
      userInfo: { name: name.trim(), email: email.trim(), phone: phone.trim() },
      shippingAddress: Object.fromEntries(Object.entries(shippingAddress).map(([field, value]) => [field, value.trim()])),
    };
    const attemptSignature = getCheckoutAttemptSignature(orderData);
    if (createdOrderSignature && createdOrderSignature !== attemptSignature) {
      const message = 'The previous order was created but still needs cart cleanup. Restore the original checkout details and retry, or explicitly start a separate order.';
      setCheckoutError(message);
      alert(message);
      return;
    }

    try {
      setCheckoutError('');
      setCanStartNewAttempt(false);
      setRetryingCleanup(false);
      setLoading(true);
      const idempotencyKey = await getCheckoutAttemptKey(orderData);
      const result = await placeOrder(orderData, idempotencyKey);
      logger.log('Order placed:', result);
      clearCheckoutAttempt();
      setCreatedOrderSignature(null);
      clearCart();
      navigate('/account/orders');
    } catch (err) {
      const response = err.response?.data;
      logger.error('Order placement error:', response?.message || err.message);
      let message = response?.message || 'Checkout could not be confirmed. Retry this checkout to safely check its status.';
      if (response?.orderCreated) {
        message = 'Your order was created, but the cart could not be cleared. Do not place a new order. Retry this checkout to finish safely using the same checkout key.';
        setRetryingCleanup(true);
        setCanStartNewAttempt(true);
        setCreatedOrderSignature(attemptSignature);
      } else if (
        err.response?.status === 409
        && response?.message === 'Idempotency-Key was already used for a different order'
      ) {
        message = 'This checkout key is already associated with different order details. No automatic retry was made. Start a new checkout attempt only if you intend to place a separate order.';
        setCanStartNewAttempt(true);
      }
      setCheckoutError(message);
      alert(message);
    } finally {
      setLoading(false);
    }
  };

  const handleStartNewAttempt = () => {
    if (!window.confirm('The previous order may already exist. Starting a new checkout could place another order. Continue only if you intend to place a separate order.')) return;
    clearCheckoutAttempt();
    setCheckoutError('');
    setCanStartNewAttempt(false);
    setRetryingCleanup(false);
    setCreatedOrderSignature(null);
  };

  return (
    <div className="mx-auto my-4 w-[calc(100%-1.5rem)] max-w-3xl rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:my-8 sm:w-[calc(100%-2.5rem)] sm:p-7">
      <h2 className="mb-5 text-center text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Checkout</h2>

      {/* User Info Form */}
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          placeholder="Name"
          className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
          value={name}
          onChange={e => setName(e.target.value)}
        />
        <input
          type="email"
          placeholder="Email (optional)"
          className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
        <input
          type="tel"
          placeholder="Phone (optional)"
          className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200 sm:col-span-2"
          value={phone}
          onChange={e => setPhone(e.target.value)}
        />
      </div>

      <fieldset className="mb-5 rounded-lg border border-gray-200 p-4">
        <legend className="px-1 text-sm font-semibold text-gray-800">Shipping address</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ['recipient', 'Recipient name', true], ['phone', 'Delivery phone', true],
            ['county', 'County', true], ['town', 'Town or city', true],
            ['area', 'Area or street', true], ['building', 'Building or house', true],
          ].map(([field, label, required]) => (
            <input key={field} type={field === 'phone' ? 'tel' : 'text'} required={required} placeholder={label}
              aria-label={label} value={shippingAddress[field]}
              onChange={(event) => setShippingAddress((current) => ({ ...current, [field]: event.target.value }))}
              className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200" />
          ))}
          <textarea placeholder="Delivery instructions (optional)" aria-label="Delivery instructions" rows={2}
            value={shippingAddress.instructions}
            onChange={(event) => setShippingAddress((current) => ({ ...current, instructions: event.target.value }))}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200 sm:col-span-2" />
        </div>
      </fieldset>

      <ul className="mb-5 divide-y divide-gray-100 border-y border-gray-200">
        {cartItems.map(item => (
          <li key={item.cartItemId || (String(item.sourceType || 'product') + ':' + String(item.productId?._id || item.productId))} className="flex flex-col gap-1 py-3 text-sm text-gray-700 sm:flex-row sm:items-center sm:justify-between">
            {item.productId.name} x{item.quantity} = $
            {((item.productId.price ?? 0) * item.quantity).toFixed(2)}
          </li>
        ))}
      </ul>

      <h3 className="mb-5 text-right text-lg font-extrabold text-gray-900 sm:text-xl">Total: ksh{totalPrice.toFixed(2)}</h3>

      {checkoutError && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm leading-relaxed text-red-800">{checkoutError}</p>}
      {canStartNewAttempt && (
        <button type="button" onClick={handleStartNewAttempt} disabled={loading} className="mb-3 min-h-12 w-full rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
          Start a separate checkout attempt
        </button>
      )}

      <button
        onClick={handlePlaceOrder}
        disabled={loading || cartItems.length === 0}
        className="min-h-12 w-full rounded-lg bg-[#F68B1E] px-5 py-3 font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
      >
        {loading ? 'Placing Order...' : retryingCleanup ? 'Retry Checkout' : 'Place Order'}
      </button>
    </div>
  );
}
