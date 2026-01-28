import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/Auth';
import ScreenLoader from './ScreenLoader';

export default function ProtectedRoute({ children }) {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return <ScreenLoader />;
  }

  if (!currentUser) {
    return <Navigate to="/login" />;
  }

  return children;
}
