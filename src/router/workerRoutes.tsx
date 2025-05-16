import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { WorkerRegistrationForm } from '@/components/worker/WorkerRegistrationForm';
import { DocumentUpload } from '@/components/worker/DocumentUpload';
import { ProtectedRoute } from '@/components/worker/ProtectedRoute';
import WorkerLogin from '@/worker/pages/Login';
// import { WorkerLoginForm } from '@/components/worker/WorkerLoginForm';

// Import your worker dashboard component
const WorkerDashboard = React.lazy(() => import('@/worker/pages/Dashboard'));

export const WorkerRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/register" element={<WorkerRegistrationForm />} />
      <Route path="/login" element={<WorkerLogin />} />
      {/* <Route path="/login" element={<WorkerLoginForm />} /> */}
      <Route path="/rejected" element={<div>Application Rejected Page (To be implemented)</div>} />

      {/* Protected routes */}
      <Route
        path="/documents"
        element={
          <ProtectedRoute>
            <DocumentUpload />
          </ProtectedRoute>
        }
      />

      {/* Verified worker only routes */}
      <Route
        path="/dashboard/*"
        element={
          <ProtectedRoute requireVerification>
            <React.Suspense fallback={<div>Loading...</div>}>
              <WorkerDashboard />
            </React.Suspense>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}; 