import logger from '../../utils/logger';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/api' // ✅ Use your Axios instance

export default function AccountOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        // ✅ Fetch orders directly from your backend using your API instance
        const response = await API.get('/api/orders/my-orders');
        if (!Array.isArray(response.data)) throw new Error('Unexpected orders response');
        setOrders(response.data);
      } catch (err) {
        logger.error('Failed to load orders:', err);
        alert('Failed to load orders.');
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  if (loading) return <p className="px-4 py-10 text-center text-sm text-gray-600">Loading your orders...</p>;
  if (orders.length === 0) return <p className="mx-auto my-8 max-w-2xl rounded-xl bg-white p-6 text-center text-sm text-gray-600 shadow-sm">You have no past orders.</p>;

  return (
    <div className="mx-auto w-full max-w-5xl px-3 py-5 sm:px-5 sm:py-8 lg:px-8">
      <h2 className="mb-5 text-2xl font-bold tracking-tight text-gray-900 sm:mb-7 sm:text-3xl">My Orders</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        {orders.map(order => (
          <div key={order._id} className="flex min-w-0 flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-2 text-sm text-gray-600">
              <span><strong>Order ID:</strong> {order._id}</span>
              <span><strong>Status:</strong> {(order.merchantGroups?.length === 1 && order.vendorGroups?.length === 0 ? order.merchantGroups[0].status : order.status)}</span>
              <span><strong>Date:</strong> {new Date(order.createdAt).toLocaleDateString()}</span>
            </div>

            <ul className="divide-y divide-gray-100 border-y border-gray-100 py-1">
              {(Array.isArray(order.products) ? order.products : []).map((p, idx) => (
                <li key={idx} className="py-2 text-sm leading-relaxed text-gray-700">
                  {p.name ?? p.productId?.name ?? 'Product'} x {p.quantity} — ${Number.isFinite(Number(p.price ?? p.productId?.price)) ? Number(p.price ?? p.productId?.price).toFixed(2) : 'N/A'}
                </li>
              ))}
            </ul>

            <Link to={`/account/orders/${order._id}`} className="inline-flex min-h-11 items-center justify-center self-start rounded-lg bg-[#232F3E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300">
              View Details
            </Link>

            <div className="text-right text-base font-bold text-gray-900">
              <strong>Total:</strong> ksh{Number(order.totalPrice || 0).toFixed(2)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
