import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  redirectTo?: string;
  requireAuth?: boolean; // true = requires authentication, false = requires NO authentication
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  redirectTo = '/dashboard',
  requireAuth = true 
}) => {
  const { loading, isAuthenticated } = useAuth();
  const location = useLocation();

  
  

  
  
  
  

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-stone-700 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // If route requires NO authentication (like signin/signup) but user IS authenticated
  if (!requireAuth && isAuthenticated) {
    
    return <Navigate to={redirectTo} replace />;
  }

  // If route requires authentication but user is NOT authenticated
  if (requireAuth && !isAuthenticated) {
    
    // Preserve the current location so we can redirect back after login
    const redirectPath = location.pathname !== '/signin' ? `?redirect_to=${encodeURIComponent(location.pathname)}` : '';
    return <Navigate to={`/signin${redirectPath}`} replace />;
  }

  // User can access this route
  
  return <>{children}</>;
};

export default ProtectedRoute;