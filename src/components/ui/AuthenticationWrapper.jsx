import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const AuthenticationWrapper = ({ children, requireAuth = true, redirectTo = '/signin' }) => {
  const { user, loading, initialized, sessionRestored } = useAuth();
  const location = useLocation();

  // Show loading spinner while initializing and session not restored
  if (!initialized || loading || !sessionRestored) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="text-gray-600">
            {!sessionRestored ? 'Restoring session...' : 'Loading...'}
          </span>
        </div>
      </div>
    );
  }

  // Handle authentication requirements
  if (requireAuth && !user) {
    // Store the attempted URL for redirect after login
    const from = location?.pathname + location?.search;
    return <Navigate to={redirectTo} state={{ from }} replace />;
  }

  // If user is authenticated and on auth pages, redirect to dashboard
  if (!requireAuth && user && (location?.pathname === '/signin' || location?.pathname === '/signup')) {
    // Get the original destination from state or default to dashboard
    const redirectPath = location?.state?.from || '/project-dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  return children;
};

export default AuthenticationWrapper;