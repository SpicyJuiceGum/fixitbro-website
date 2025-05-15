import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import { WorkerAuthProvider } from "../context/WorkerAuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import RoleProtectedRoute from "@/components/RoleProtectedRoute";
import Index from "../landing/layouts/Index";
import NotFound from "../landing/pages/NotFound";
import About from "../landing/pages/About";
import SignUpPage from '../landing/pages/SignUpPage';
import Login from '../landing/pages/Login';
import ForgotPassword from '../landing/pages/ForgotPassword';
import OurServices from '../landing/pages/OurServices';
import Features from '../landing/pages/Features';
import Careers from '../landing/pages/Careers';
import Help from '../landing/pages/Help';
import Privacy from '../landing/pages/Privacy';
import Reviews from '../landing/pages/Reviews';
import WorkerApplication from '../landing/pages/WorkerApplication';
import ClientDashboard from '../dashboard/pages/ClientDashboard';
import WorkerDashboard from '../dashboard/pages/WorkerDashboard';
import AdminDashboard from '../dashboard/pages/AdminDashboard';
import AdminSignUpPage from '../landing/pages/AdminSignUpPage';
import { DocumentUpload } from '@/components/worker/DocumentUpload';
import TechnicianDashboard from '../dashboard/pages/TechnicianDashboard';
import CarpentryDashboard from '../dashboard/pages/CarpentryDashboard';
import PlumbingDashboard from '../dashboard/pages/PlumbingDashboard';
import { WorkerRoutes } from '../router/workerRoutes';

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <WorkerAuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Index />} />
              <Route path="/about" element={<About />} />
              <Route path="/signup" element={<SignUpPage />} />
              <Route path="/admin-signup" element={<AdminSignUpPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/our-services" element={<OurServices />} />
              <Route path="/features" element={<Features />} />
              <Route path="/careers" element={<Careers />} />
              <Route path="/help" element={<Help />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/reviews" element={<Reviews />} />
              <Route path="/worker-application" element={<WorkerApplication />} />

              {/* Protected Routes */}
              <Route path="/client-dashboard" element={<RoleProtectedRoute role="client"><ClientDashboard /></RoleProtectedRoute>} />
              <Route path="/worker-dashboard" element={<RoleProtectedRoute role="worker"><WorkerDashboard /></RoleProtectedRoute>} />
              <Route path="/admin-dashboard" element={<RoleProtectedRoute role="admin"><AdminDashboard /></RoleProtectedRoute>} />
              <Route path="/dashboard/technician" element={<TechnicianDashboard />} />
              <Route path="/dashboard/carpentry" element={<CarpentryDashboard />} />
              <Route path="/dashboard/plumbing" element={<PlumbingDashboard />} />

              {/* Worker Nested Routes */}
              <Route path="/worker/*" element={<WorkerRoutes />} />

              {/* Catch-all Route */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </WorkerAuthProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
