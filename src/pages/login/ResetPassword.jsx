import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../api/api'

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    if (newPassword.length < 8) {
      return setMessage('❌ Password must be at least 8 characters');
    }

    try {
      setLoading(true);
      const { data } = await API.post(`/auth/reset-password/${token}`, {
        newPassword,
      }, {
        withCredentials: true
      });

      setMessage('✅ ' + data.message);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-5 shadow-lg sm:p-8">
        <h2 className="mb-6 text-center text-2xl font-bold tracking-tight text-gray-900">🔒 Reset Password</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="password"
            placeholder="New Password"
            className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <button type="submit" disabled={loading} className="min-h-12 w-full rounded-lg bg-[#F68B1E] px-4 py-3 font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400">
            {loading ? 'Please wait...' : 'Reset Password'}
          </button>
        </form>
        {message && <p className="mt-4 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">{message}</p>}
      </div>
    </div>
  );
}
