import logger from '../../utils/logger';
import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SearchBar from '../search/SearchBar';
import { CartContext } from '../../context/CartContext';
import { UserContext } from '../../context/UserContext';
import API from '../../api/api'
import { createLoginPath } from '../../utils/authReturnPath';
import { FaUser } from 'react-icons/fa';
import {  FaStore } from 'react-icons/fa';


export default function Navbar({ searchTerm, setSearchTerm }) {
  const { cartItems, cartError } = useContext(CartContext);
  const { user, setUser } = useContext(UserContext); // ✅ Use global user context
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCartDropdown, setShowCartDropdown] = useState(false);
  const navigate = useNavigate();
  const loginPath = createLoginPath(`${window.location.pathname}${window.location.search}${window.location.hash}`);

  const logout = async () => {
    try {
      await API.post('/api/auth/logout');
      setUser(null);
      navigate('/login');
    } catch (err) {
      logger.error('Logout failed:', err);
      // Still redirect even if logout fails
      setUser(null);
      navigate('/login');
    }
  };

  const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="w-full">
    <nav className="sticky top-0 z-50 mx-auto flex w-full max-w-screen-2xl flex-wrap items-center gap-x-4 gap-y-2 bg-gray-100 px-3 py-2 text-gray-900 sm:px-5 lg:flex-nowrap lg:gap-5 lg:px-8">
      <div className="flex min-w-0 flex-1 items-center justify-between lg:flex-none">
        <Link to="/" aria-label="Dvepo home" className="inline-flex shrink-0 items-center rounded-md p-1 transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500">
          <img src="/favicon.png" alt="Dvepo" className="h-9 w-auto max-w-[7rem] object-contain sm:h-10 sm:max-w-[8rem]" />
        </Link>
         <button
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-transparent p-0 text-xl text-gray-800 transition hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 lg:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          ☰
        </button> 
      </div>
      <div className="order-3 w-full lg:order-none lg:flex-1">
    <SearchBar value={searchTerm} onChange={setSearchTerm} />
     </div>

      <ul className={`w-full flex-col gap-1 pt-2 lg:flex lg:w-auto lg:flex-row lg:items-center lg:gap-5 lg:pt-0 ${menuOpen ? 'flex' : 'hidden'}`}>
        <li><Link to="/products" className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-semibold text-gray-800 transition hover:bg-gray-200 hover:text-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"> <FaStore className="mr-1" />shop</Link></li>
        {/*<li><Link to="/trending" className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-semibold text-gray-800 transition hover:bg-gray-200 hover:text-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500">Trending</Link></li>*/}
        <li><Link to="/messages" className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-semibold text-gray-800 transition hover:bg-gray-200 hover:text-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500">Messages</Link></li>

        <li
          className="relative"
          onMouseEnter={() => setShowCartDropdown(true)}
          onMouseLeave={() => setShowCartDropdown(false)}
        >
          <Link to="/cart" className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-semibold text-gray-800 transition hover:bg-gray-200 hover:text-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500">
            🛒 Cart ({totalQuantity})
          </Link>

          {showCartDropdown && cartItems.length > 0 && (
            <div className="absolute left-0 top-full z-20 mt-2 w-[min(20rem,90vw)] rounded-xl border border-gray-200 bg-white p-3 text-gray-800 shadow-xl lg:left-auto lg:right-0">
              {cartItems.slice(0, 3).map(item => (
                <div
                  key={item.cartItemId || (String(item.sourceType || 'product') + ':' + String(item.productId?._id || item.productId))}
                  className="flex justify-between gap-2 border-b border-gray-100 py-2 text-sm last:border-0"
                >
                  <span className="min-w-0 truncate">{item.productId?.name || 'Unavailable product'}</span>
                  <span className="shrink-0 text-gray-500">x{item.quantity}</span>
                  <span className="shrink-0 font-medium">ksh{Number(item.productId?.price ?? 0).toFixed(2)}</span>
                </div>
              ))}
              <Link to="/cart" className="mt-2 flex min-h-11 items-center justify-center rounded-lg bg-[#F68B1E] px-3 py-2 text-sm font-bold text-white transition hover:bg-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300">View Full Cart</Link>
            </div>
          )}
        </li>

        {cartError && <li role="alert" className="w-full rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 lg:max-w-xs">{cartError}</li>}

        {user ? (
          <>
            <li className="flex min-h-11 items-center gap-2 px-3 py-2 text-sm font-medium text-gray-800">
              {user.profilePhoto ? (
                <img
                  src={user.profilePhoto}
                  alt="Profile"
                    className="h-8 w-8 rounded-full object-cover ring-2 ring-gray-300"
                />
              ) : (
                <span>Hi, {user.fullName?.split(' ')[0]}</span>
              )}
            </li>
            <li><Link to="/account" className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-semibold text-gray-800 transition hover:bg-gray-200 hover:text-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500">
              <FaUser className="mr-1" /> Account
              </Link></li>
            <li>
              <button onClick={logout} className="min-h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 text-sm font-semibold text-gray-800 transition hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 lg:w-auto">Logout</button>
            </li>
          </>
        ) : (
          <li><Link to={loginPath} className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-semibold text-gray-800 transition hover:bg-gray-200 hover:text-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500">Login</Link></li>
        )}

       
      </ul>
    </nav>
    </div>
  );
}
