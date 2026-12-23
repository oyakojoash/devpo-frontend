import logger from '../../utils/logger';
// src/pages/login/Login.jsx
import React, { useState, useContext } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import API from '../../api/api'
import { UserContext } from '../../context/UserContext';
import { getLoginReturnTo } from '../../utils/authReturnPath';

export default function Login() {
  const { setUser } = useContext(UserContext); // ✅ Access global user state
  const [isLogin, setIsLogin] = useState(true);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = getLoginReturnTo(location.search);

  const validateEmail = (email) => /\S+@\S+\.\S+/.test(email);
  const validatePassword = (pwd) =>
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/.test(pwd);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const { fullName, email, password, phone } = form;

    if (!validateEmail(email)) return setError('❌ Enter a valid email');
    if (!isLogin && !validatePassword(password))
      return setError('❌ Password must include uppercase, lowercase, number, and symbol');
    if (!isLogin && !termsAccepted)
      return setError('Please accept the Terms and Conditions and Privacy Policy to continue.');

    logger.log("🟢 Form submitted");

    setLoading(true);

    const url = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin ? { email, password } : { fullName, email, password, phone, termsAccepted: true };

    

    try {
      await API.post(url, payload, { withCredentials: true });
      if (isLogin) {
        const userRes = await API.get('/api/auth/me');
        setUser(userRes.data);
        setSuccess('Login successful!');
        navigate(returnTo, { replace: true });
      } else {
        setSuccess('✅ Registered successfully. Please login.');
        setIsLogin(true);
      }

      setForm({ fullName: '', email: '', password: '', phone: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
      logger.error("🧵 Full error object:", err);
    } finally {
      setLoading(false);
      logger.log("🛑 Loading finished");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-5 shadow-lg sm:p-8">
        <h2 className="mb-6 text-center text-2xl font-bold tracking-tight text-gray-900">{isLogin ? 'Login' : 'Sign Up'}</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {!isLogin && (
            <>
              <input
                type="text"
                name="fullName"
                placeholder="Full Name"
                className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
                value={form.fullName}
                onChange={handleChange}
                required
              />
              <input
                type="tel"
                name="phone"
                placeholder="Phone Number"
                className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
                value={form.phone}
                onChange={handleChange}
                required
              />
            </>
          )}

          <input
            type="email"
            name="email"
            placeholder="Email"
            className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
            value={form.email}
            onChange={handleChange}
            required
          />

          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Password"
              className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 pr-16 text-sm text-gray-900 placeholder:text-gray-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
              value={form.password}
              onChange={handleChange}
              required
            />
            <span
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-sm font-semibold text-orange-700 hover:text-orange-800"
            >
              {showPassword ? 'Hide' : 'Show'}
            </span>
          </div>

          {isLogin && (
            <div className="text-right">
              <Link to="/forgot-password" className="text-sm font-medium text-orange-700 hover:text-orange-800 hover:underline">
                Forgot Password?
              </Link>
            </div>
          )}

          {!isLogin && (
            <label className="flex items-start gap-2 text-sm leading-relaxed text-gray-700">
              <input
                type="checkbox"
                checked={termsAccepted}
                required
                onChange={(event) => setTermsAccepted(event.target.checked)}
                className="mt-1 accent-orange-600"
              />
              <span>
                I have read and agree to the <Link to="/terms" className="font-semibold text-orange-700 underline">Terms and Conditions</Link> and <Link to="/privacy" className="font-semibold text-orange-700 underline">Privacy Policy</Link>.
              </span>
            </label>
          )}
          {error && <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
          {success && <p className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">{success}</p>}

          <button type="submit" disabled={loading} className="mt-1 min-h-12 w-full rounded-lg bg-[#F68B1E] px-4 py-3 font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400">
            {loading ? 'Please wait...' : isLogin ? 'Login' : 'Create Account'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-gray-600">
          {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
          <span
            onClick={() => {
              setIsLogin(!isLogin);
              setTermsAccepted(false);
              setError('');
              setSuccess('');
            }}
            className="cursor-pointer font-semibold text-orange-700 hover:text-orange-800 hover:underline"
          >
            {isLogin ? 'Sign Up' : 'Login'}
          </span>
        </p>
      </div>
    </div>
  );
}
