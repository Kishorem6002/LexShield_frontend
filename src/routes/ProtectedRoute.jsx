import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

function ProtectedRoute({ children }) {
  const { isAuthenticated, initialized } = useAuthStore();

  if (!initialized) return null; // wait for fetchMe to complete

  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

export default ProtectedRoute;
