import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { UserContext } from '../../context/UserContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useContext(UserContext);

  if (loading) return <div className="grid min-h-[40vh] place-items-center px-4 text-center text-sm text-gray-600">Checking authentication...</div>;
  return user ? children : <Navigate to="/login" replace />;
}
