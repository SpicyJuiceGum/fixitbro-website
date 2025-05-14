import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useWorkerAuth } from '@/context/WorkerAuthContext';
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
  const location = useLocation();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!worker) {
    // Redirect to login if not authenticated
    return <Navigate to="/worker/login" state={{ from: location }} replace />;
  }

  if (requireVerification && worker.status !== WorkerStatus.VERIFIED) {
    // Redirect to appropriate page based on status
    switch (worker.status) {
      case WorkerStatus.PENDING_VERIFICATION:
        return <Navigate to="/worker/register" replace />;
      case WorkerStatus.UNDER_REVIEW:
        return <Navigate to="/worker/documents" replace />;
      case WorkerStatus.REJECTED:
        return <Navigate to="/worker/rejected" replace />;
      default:
        return <Navigate to="/worker/login" replace />;
    }
  }

  return <>{children}</>;
}; 