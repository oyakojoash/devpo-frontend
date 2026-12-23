import React, { lazy, Suspense, useEffect, useState } from 'react';
import "./index.css";
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/NavBar/Navbar';
import { MockCustomerProvider } from './context/MockCustomerContext';
const ProductsPage = lazy(() => import('./pages/Productpage/ProductsPage'));
const CartPage = lazy(() => import('./pages/Cartpage/CartPage'));
const Login = lazy(() => import('./pages/login/Login'));
const Account = lazy(() => import('./pages/account/Account'));
const ForgotPassword = lazy(() => import('./pages/login/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/login/ResetPassword'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const ProductDetails = lazy(() => import('./pages/ProductDetails/ProductDetails'));
const ReferralRedirect = lazy(() => import('./pages/ReferralRedirect/ReferralRedirect'));
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
const VendorPage = lazy(() => import('./pages/VendorPage/VendorPage'));
const AccountOrdersPage = lazy(() => import('./pages/AccountOrdersPage/AccountOrdersPage'));
const OrderDetailsPage = lazy(() => import('./pages/OrderDetailsPage/OrderDetailsPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage/CheckoutPage'));
const MessagesPage = lazy(() => import('./pages/MessagesPage/MessagesPage'));
const TrendingPage = lazy(() => import('./pages/TrendingPage/TrendingPage'));
const CustomerHubPage = lazy(() => import('./pages/CustomerHubPage/CustomerHubPage'));
const AdminSupportPage = lazy(() => import('./pages/AdminSupportPage/AdminSupportPage'));


import { useContext } from 'react';
import { CartContext } from './context/CartContext';

function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const { cartItems } = useContext(CartContext); // ✅ Get from context

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearchTerm(searchTerm), 300);
    return () => window.clearTimeout(timer);
  }, [searchTerm]);

  return (
    <MockCustomerProvider>
    <div className="min-h-screen w-full bg-gray-100 text-gray-900">
    < >

      <Navbar
        cartItemCount={cartItems.length}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
      />

      <Suspense fallback={<div className="grid min-h-[40vh] place-items-center text-sm text-gray-600">Loading...</div>}>
      <Routes>
        <Route path="/r/:code" element={<ReferralRedirect />} />
        <Route
          path="/"
          element={<ProductsPage searchTerm={debouncedSearchTerm} showStories />}
        />
        <Route
          path="/products"
          element={<ProductsPage searchTerm={debouncedSearchTerm} />}
        />
        <Route
          path="/products/:id"
          element={<ProductDetails />}
        />
        <Route
          path="/cart"
          element={<CartPage />}
        />
        <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/vendor/:vendorId" element={<VendorPage />} />
        <Route path="/messages" element={<ProtectedRoute><MessagesPage /></ProtectedRoute>} />
        <Route path="/messages/:conversationId" element={<ProtectedRoute><MessagesPage /></ProtectedRoute>} />
        <Route path="/trending" element={<TrendingPage />} />
        <Route path="/stores/:storeId" element={<VendorPage />} />
        <Route path="/support/admin" element={<AdminSupportPage />} />
        <Route
          path="/account"
          element={<CustomerHubPage />}
        />
        <Route path="/account/settings" element={<ProtectedRoute><Account /></ProtectedRoute>} />
        <Route path="/account/orders" element={<ProtectedRoute><AccountOrdersPage /></ProtectedRoute>} />
        <Route path="/account/orders/:orderId" element={<ProtectedRoute><OrderDetailsPage /></ProtectedRoute>} />
      </Routes>
      </Suspense>
    </>
    </div>
    </MockCustomerProvider>
  );
}

export default App;
