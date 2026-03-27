import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

function GuestRoute({ children }) {
  const { isAuthenticated, initialized } = useAuthStore();

  if (!initialized) return null; // wait for fetchMe to complete

  return isAuthenticated ? <Navigate to="/feed" replace /> : children;
}

export default GuestRoute;
