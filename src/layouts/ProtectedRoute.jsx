import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/contexts';

// Route guard: logged-out visitors go to /login, and come back here after logging in
export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}
