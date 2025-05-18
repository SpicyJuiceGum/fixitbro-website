import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

interface RoleProtectedRouteProps {
  children: React.ReactNode;
  role: string;
}

const RoleProtectedRoute: React.FC<RoleProtectedRouteProps> = ({ children, role }) => {
  const { user, userProfile, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!user || !userProfile || userProfile.role !== role) {
    return <Navigate to="/" replace />;
  }

  // Check if worker is not verified and trying to access worker dashboard
  if (role === 'worker' && !userProfile.isVerified) {
    return <Navigate to="/worker/documents" replace />;
  }

  return <>{children}</>;
};

export default RoleProtectedRoute; 