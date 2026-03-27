import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

function AdminRoute({ children }) {
  const { isAuthenticated, initialized, user } = useAuthStore();

  if (!initialized) return null;

  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;
  if (!user?.is_admin)  return <Navigate to="/feed"        replace />;

  return children;
}

export default AdminRoute;
