import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useWorkerAuth } from '@/context/WorkerAuthContext';
import { WorkerStatus } from '@/types/worker';
import LoadingPage from '@/components/ui/LoadingPage';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireWorker?: boolean;
  requireVerification?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireWorker = false,
  requireVerification = false,
}) => {
  const { user, userProfile, isLoading: authLoading } = useAuth();
  const location = useLocation();
  let worker, workerLoading;

  if (requireWorker) {
    const workerAuth = useWorkerAuth(); // eslint-disable-line
    worker = workerAuth.worker;
    workerLoading = workerAuth.loading;
  }

  if (authLoading || (requireWorker && workerLoading)) {
    return <LoadingPage />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireWorker) {
    if (userProfile?.role === 'worker' && !worker) {
      return <Navigate to="/worker/register" replace />;
    }

    if (requireVerification && worker && worker.status !== WorkerStatus.VERIFIED) {
      switch (worker.status) {
        case WorkerStatus.PENDING_VERIFICATION:
          return <Navigate to="/documents" replace />;
        case WorkerStatus.UNDER_REVIEW:
          return <Navigate to="/documents" replace />;
        case WorkerStatus.REJECTED:
          return <Navigate to="/worker/rejected" replace />;
        default:
          return <Navigate to="/login" replace />;
      }
    }
  }

  return <>{children}</>;
}; 