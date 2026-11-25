import logger from '../../utils/logger';
// src/pages/account/Account.jsx
import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import API from '../../api/api'
import { UserContext } from '../../context/UserContext';

export default function Account() {
  const { user, setUser } = useContext(UserContext); // ✅ Use global user context
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({ fullName: '', email: '', phone: '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ error: '', success: '' });

  const navigate = useNavigate();

  // ✅ Initialize form with user data when available
  useEffect(() => {
    if (user) {
      setForm({
        fullName: user.fullName || '',
        email: user.email || '',
        phone: user.phone || '',
      });
    }
  }, [user]);

  // ✅ Redirect to login if user is null (not authenticated)
  useEffect(() => {
    if (user === null) {
      setMsg({ error: '⚠️ Session expired. Please login.', success: '' });
      setTimeout(() => navigate('/login'), 1500);
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  // ✅ Save profile with cookie
  const handleSave = async () => {
    setLoading(true);
    setMsg({ error: '', success: '' });
    try {
      await API.put('/api/user/me', form, { withCredentials: true });
      // ✅ Update global user state with new data
      setUser({ ...user, ...form });
      setMsg({ success: '✅ Profile updated', error: '' });
      setEditMode(false);
    } catch (err) {
      setMsg({ error: err.response?.data?.message || '❌ Update failed', success: '' });
    } finally {
      setLoading(false);
    }
  };

  // ✅ Update password with cookie
  const handlePasswordUpdate = async () => {
    setLoading(true);
    setMsg({ error: '', success: '' });
    try {
      const res = await API.put('/api/user/password', passwords, { withCredentials: true });
      setMsg({ success: res.data.message, error: '' });
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setMsg({ error: err.response?.data?.message || '❌ Password change failed', success: '' });
    } finally {
      setLoading(false);
    }
  };

  // ✅ Logout with cookie
  const handleLogout = async () => {
    try {
      await API.post('/api/auth/logout', {}, { withCredentials: true });
      setUser(null); // ✅ Clear global user state
      navigate('/login');
    } catch (err) {
      logger.error('Logout error:', err);
      // ✅ Even if logout fails, clear user state locally
      setUser(null);
      navigate('/login');
    }
  };

  if (!user) return <div className="mx-auto max-w-3xl px-4 py-10 text-center text-sm text-gray-600">Loading account...</div>;

  return (
    <div className="mx-auto my-5 w-[calc(100%-1.5rem)] max-w-3xl rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:my-8 sm:w-[calc(100%-2.5rem)] sm:p-7">
      <h2 className="mb-5 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Account</h2>

      {msg.error && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{msg.error}</p>}
      {msg.success && <p className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">{msg.success}</p>}

      <div className="mb-5 rounded-xl border border-gray-200 border-l-4 border-l-orange-400 bg-gray-50 p-4 sm:p-5">
        <label className="mb-1 block text-sm font-semibold text-gray-700">Full Name</label>
        {editMode ? (
          <input type="text" name="fullName" value={form.fullName} onChange={handleChange} className="mb-3 h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200" />
        ) : (
          <p className="mb-3 text-sm text-gray-900">{user.fullName}</p>
        )}

        <label className="mb-1 block text-sm font-semibold text-gray-700">Email</label>
        {editMode ? (
          <input type="email" name="email" value={form.email} onChange={handleChange} disabled className="mb-3 h-11 w-full rounded-lg border border-gray-300 bg-gray-100 px-3 text-sm text-gray-500 disabled:cursor-not-allowed" />
        ) : (
          <p className="mb-3 break-all text-sm text-gray-900">{user.email}</p>
        )}

        <label className="mb-1 block text-sm font-semibold text-gray-700">Phone</label>
        {editMode ? (
          <input type="text" name="phone" value={form.phone} onChange={handleChange} className="mb-3 h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200" />
        ) : (
          <p className="mb-3 text-sm text-gray-900">{user.phone || '—'}</p>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          {editMode ? (
            <>
              <button onClick={handleSave} disabled={loading} className="min-h-11 rounded-lg bg-[#232F3E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50">
                {loading ? 'Saving...' : 'Save'}
              </button>
              <button onClick={() => setEditMode(false)} className="min-h-11 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50">Cancel</button>
            </>
          ) : (
            <button onClick={() => setEditMode(true)} className="min-h-11 rounded-lg bg-[#232F3E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700">Edit Profile</button>
          )}
        </div>
      </div>

      <div className="mb-5 rounded-xl border border-gray-200 border-l-4 border-l-orange-400 bg-gray-50 p-4 sm:p-5">
        <h3 className="mb-4 text-lg font-bold text-gray-900">Change Password</h3>
        <input
          type="password"
          name="currentPassword"
          placeholder="Current Password"
          value={passwords.currentPassword}
          onChange={handlePasswordChange}
          className="mb-3 h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
        />
        <input
          type="password"
          name="newPassword"
          placeholder="New Password"
          value={passwords.newPassword}
          onChange={handlePasswordChange}
          className="mb-3 h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
        />
        <button onClick={handlePasswordUpdate} disabled={loading} className="min-h-11 rounded-lg bg-[#F68B1E] px-4 py-2 text-sm font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50">
          {loading ? 'Updating...' : 'Update Password'}
        </button>
         <Link to="/account/orders" className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-[#232F3E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700">
        View My Orders
       </Link>
      </div>

      <button className="min-h-11 w-full rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800 sm:w-auto" onClick={handleLogout}>
        Logout
      </button>

      <p className="mt-7 border-t border-gray-100 pt-5 text-center text-sm leading-relaxed text-gray-600">For any inquiries, please contact this email: <a className="font-semibold text-orange-700 hover:underline" href="mailto:dvepo1041@gmail.com">dvepo1041@gmail.com</a></p>
    </div>
  );
}
