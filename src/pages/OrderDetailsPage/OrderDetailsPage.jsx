import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchOrderById, cancelOrder, markPaymentSent } from '../../services/orderService';

export default function OrderDetailsPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentMessage, setPaymentMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchOrderById(orderId);
        setOrder(data);
      } catch (err) {
        alert('Failed to load order.');
        navigate('/account/orders');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [orderId, navigate]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      const updated = await cancelOrder(orderId);
      setOrder(updated.order);
    } catch (err) {
      alert('Failed to cancel order.');
    }
  };

  const handlePaymentSent = async () => {
    try {
      const result = await markPaymentSent(orderId);
      setOrder(result.order);
      setPaymentMessage('Payment Sent recorded. Your Merchant will confirm receipt.');
    } catch (err) { setPaymentMessage(err.response?.data?.message || 'Could not record Payment Sent.'); }
  };

  if (loading) return <p className="px-4 py-10 text-center text-sm text-gray-600">Loading...</p>;
  if (!order) return <p className="px-4 py-10 text-center text-sm text-gray-600">Order not found</p>;

  return (
    <div className="mx-auto my-4 w-[calc(100%-1.5rem)] max-w-4xl rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:my-8 sm:w-[calc(100%-2.5rem)] sm:p-7">
      <h2 className="mb-5 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Order Details</h2>
      <p className="mb-2 break-all text-sm text-gray-600"><strong className="text-gray-800">Order ID:</strong> {order._id}</p>
      <p className="mb-2 text-sm text-gray-600"><strong className="text-gray-800">Status:</strong> {order.status}</p>
      <p className="mb-4 text-sm text-gray-600"><strong className="text-gray-800">Date:</strong> {new Date(order.createdAt).toLocaleString()}</p>

      <ul className="my-4 divide-y divide-gray-100 border-y border-gray-200">
        {(Array.isArray(order.products) ? order.products : []).map((p, i) => (
          <li key={i} className="grid grid-cols-1 gap-1 py-3 text-sm text-gray-700 sm:grid-cols-4 sm:gap-3">
            <div className="break-words font-medium text-gray-900">{p.name ?? p.productId?.name ?? 'Unknown Product'}</div>
            <div>Qty: {p.quantity}</div>
            <div>Price: ksh{Number.isFinite(Number(p.price ?? p.productId?.price)) ? Number(p.price ?? p.productId?.price).toFixed(2) : 'N/A'}</div>
            <div>Subtotal: ${(Number(p.quantity || 0) * Number(p.price ?? p.productId?.price ?? 0)).toFixed(2)}</div>
          </li>
        ))}
      </ul>

      {(order.merchantGroups || []).map((group, index) => (
        <section key={String(group.merchant || index)} className="my-4 rounded-lg border border-gray-200 p-4">
          <h3 className="font-semibold text-gray-900">Merchant order status: {group.status}</h3>
          {(group.paymentInstruction || group.paymentLink) && <div className="mt-2 text-sm text-gray-700"><p>{group.paymentInstruction}</p>{group.paymentLink && <a className="text-blue-700 underline" href={group.paymentLink} target="_blank" rel="noreferrer">Payment link</a>}</div>}
          <p className="mt-2 text-sm">Payment: {group.paymentConfirmedAt ? 'Confirmed by Merchant' : group.paymentSentAt ? 'Sent, awaiting Merchant confirmation' : 'Not marked sent'}</p>
          {(group.paymentInstruction || group.paymentLink) && !group.paymentSentAt && <button className="mt-3 rounded bg-emerald-700 px-3 py-2 text-sm font-semibold text-white" onClick={handlePaymentSent}>Payment Sent</button>}
        </section>
      ))}
      {paymentMessage && <p role="status" className="my-3 text-sm text-gray-700">{paymentMessage}</p>}

      <p className="mt-4 text-right text-lg font-extrabold text-gray-900"><strong>Total:</strong> ksh{Number(order.totalPrice || 0).toFixed(2)}</p>

      {[ 'pending' ].includes(String(order.status || '').toLowerCase()) && (order.merchantGroups || []).every((group) => group.status === 'pending') && (
        <button className="mt-5 min-h-11 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400" onClick={handleCancel}>
          Cancel Order
        </button>
      )}
    </div>
  );
}
