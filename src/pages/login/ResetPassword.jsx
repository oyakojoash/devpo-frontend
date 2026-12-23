import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import API from '../../api/api';

const validPassword = (value) => typeof value === 'string' &&
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,128}$/.test(value);

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    if (!validPassword(newPassword)) {
      setMessage('Password must be 8–128 characters and include uppercase, lowercase, a number, and a symbol.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage('The passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await API.post('/api/auth/reset-password', { token, newPassword });
      setMessage(data.message || 'Password reset successful. You can now log in.');
      window.setTimeout(() => navigate('/login', { replace: true }), 1800);
    } catch (error) {
      setMessage(error.response?.data?.message || 'This reset link is invalid or expired. Request a new link and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-8">
      <section className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-5 shadow-lg sm:p-8">
        <h1 className="mb-6 text-center text-2xl font-bold text-gray-900">Reset Password</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="password"
            autoComplete="new-password"
            maxLength={128}
            placeholder="New password"
            className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            required
          />
          <input
            type="password"
            autoComplete="new-password"
            maxLength={128}
            placeholder="Confirm new password"
            className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
          />
          <button type="submit" disabled={loading} className="min-h-12 w-full rounded-lg bg-[#F68B1E] px-4 py-3 font-bold text-white disabled:opacity-50">
            {loading ? 'Please wait…' : 'Reset password'}
          </button>
        </form>
        {message && <p role="status" className="mt-4 rounded-lg bg-gray-50 p-3 text-center text-sm text-gray-700">{message}</p>}
        <p className="mt-4 text-center text-sm text-gray-600"><Link to="/forgot-password" className="font-semibold text-orange-700 underline">Request another reset link</Link></p>
      </section>
    </main>
  );
}
