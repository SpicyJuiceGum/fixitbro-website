import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useWorkerAuth } from '@/context/WorkerAuthContext';
import { useAuth } from '@/context/AuthContext';
import { WorkerStatus } from '@/types/worker';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireVerification?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requireVerification = false 
}) => {
  const { worker, loading } = useWorkerAuth();
  const { user, userProfile, isLoading: authLoading } = useAuth();
  const location = useLocation();

  if (loading || authLoading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    // Not authenticated at all
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (userProfile?.role === 'worker' && !worker) {
    // Authenticated as worker, but no worker document
    return <Navigate to="/worker/register" replace />;
  }

  if (requireVerification && worker && worker.status !== WorkerStatus.VERIFIED) {
    // Redirect to appropriate page based on status
    switch (worker.status) {
      case WorkerStatus.PENDING_VERIFICATION:
        return <Navigate to="/worker/register" replace />;
      case WorkerStatus.UNDER_REVIEW:
        return <Navigate to="/worker/documents" replace />;
      case WorkerStatus.REJECTED:
        return <Navigate to="/worker/rejected" replace />;
      default:
        return <Navigate to="/login" replace />;
    }
  }

  return <>{children}</>;
}; 