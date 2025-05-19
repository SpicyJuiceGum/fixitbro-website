import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/context/AuthContext';

interface RoleProtectedRouteProps {
  children: React.ReactNode;
  role: UserRole;
}

const RoleProtectedRoute: React.FC<RoleProtectedRouteProps> = ({ children, role }) => {
  const { user, userProfile, isLoading, hasRole } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!user || !userProfile || !hasRole(role)) {
    return <Navigate to="/" replace />;
  }

  // Check if worker is not verified and trying to access worker dashboard
  if (role === 'worker' && !userProfile.isVerified) {
    return <Navigate to="/worker/documents" replace />;
  }

  return <>{children}</>;
};

export default RoleProtectedRoute;