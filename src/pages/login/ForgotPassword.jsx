import React, { useState } from 'react';
import API from '../../api/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setLoading(true);
    try {
      const { data } = await API.post('/api/auth/forgot-password', { email });
      setMessage(data.message || 'If the account exists, a reset link has been sent.');
    } catch (_error) {
      setMessage('If the account exists, a reset link has been sent.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-8">
      <section className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-5 shadow-lg sm:p-8">
        <h1 className="mb-3 text-center text-2xl font-bold text-gray-900">Forgot Password</h1>
        <p className="mb-6 text-center text-sm text-gray-600">Enter your email and, if an account exists, we will send a password reset link.</p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <button type="submit" disabled={loading} className="min-h-12 w-full rounded-lg bg-[#F68B1E] px-4 py-3 font-bold text-white disabled:opacity-50">
            {loading ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
        {message && <p role="status" className="mt-4 rounded-lg bg-gray-50 p-3 text-center text-sm text-gray-700">{message}</p>}
      </section>
    </main>
  );
}
