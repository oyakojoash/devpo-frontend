import logger from '../utils/logger';
// src/services/orderService.js
import API from '../api/api';

// ✅ Place a new order
export const placeOrder = async (orderData, idempotencyKey) => {
  try {
    const res = await API.post('/api/orders', orderData, {
      headers: { 'Idempotency-Key': idempotencyKey },
    });
    return res.data;
  } catch (err) {
    logger.error('[placeOrder] failed:', err.response?.data?.message || err.message);
    throw err;
  }
};

// ✅ Fetch a single order by ID
export const fetchOrderById = async (id) => {
  try {
    const res = await API.get(`/api/orders/${id}`);
    return res.data;
  } catch (err) {
    logger.error('[fetchOrderById] ❌', err);
    throw err;
  }
};

// ✅ Cancel an order by ID
export const cancelOrder = async (id) => {
  try {
    const res = await API.patch(`/api/orders/${id}/cancel`);
    return res.data;
  } catch (err) {
    logger.error('[cancelOrder] ❌', err);
    throw err;
  }
};

export const markPaymentSent = async (id) => {
  const res = await API.patch(`/api/orders/${id}/payment-sent`);
  return res.data;
};

// ✅ Get all orders of logged-in user
export const getUserOrders = async () => {
  try {
    const res = await API.get('/api/orders/my-orders');
    return res.data;
  } catch (err) {
    logger.error('[getUserOrders] ❌', err);
    throw err;
  }
};
