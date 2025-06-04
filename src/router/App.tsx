import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import { WorkerAuthProvider } from "../context/WorkerAuthContext";
import { ChatProvider } from "@/context/ChatContext";
import { ProtectedRoute } from "@/worker/ProtectedRoute";
import RoleProtectedRoute from "@/worker/pages/RoleProtectedRoute";
import Index from "../landing/layouts/Index";
import NotFound from "../landing/pages/NotFound";
import About from "../landing/pages/About";
import Login from '../landing/pages/Login';
import ForgotPassword from '../landing/pages/ForgotPassword';
import OurServices from '../landing/pages/OurServices';
import Features from '../landing/pages/Features';
import Careers from '../landing/pages/Careers';
import Help from '../landing/pages/Help';
import Privacy from '../landing/pages/Privacy';
import Reviews from '../landing/pages/Reviews';
import WorkerApplication from '../worker/pages/WorkerApplication';
import { ClientDashboard } from '../client/pages/ClientDashboard';
import { AdminDashboard } from '../admin/pages/AdminDashboard';
import AdminSignUpPage from '../admin/pages/AdminSignUpPage';
import ChooseAccountType from '../landing/pages/ChooseAccountType';
import { WaitingApproval } from '../worker/pages/WaitingApproval';
import Rejected from '../worker/pages/Rejected';
import { WorkerSignUp } from '../worker/pages/WorkerSignUp';
import { ClientSignUp } from '../client/pages/ClientSignUp';
import CarpentryDashboard from '../client/pages/CarpentryDashboard';
import TechnicianDashboard from '../client/pages/TechnicianDashboard';
import PlumbingDashboard from '../client/pages/PlumbingDashboard';
import { ServiceSchedule } from '../client/pages/ServiceSchedule';
import { WorkerRegistrationForm } from '@/worker/pages/WorkerRegistrationForm';
import { DocumentUpload } from '@/worker/DocumentUpload';
import { WorkerLogin } from '@/worker/pages/Login';
import WorkerDashboard from '@/worker/pages/Dashboard';
import { lazy } from 'react';

const AvailabilityPage = lazy(() => import('@/worker/pages/availability'));
import { ChatPage } from '@/pages/ChatPage';
import PaymentPage from '@/client/pages/PaymentPage';
import PaymentConfirmation from '@/client/pages/PaymentConfirmation';
import { WorkerJobProvider } from '@/context/WorkerJobContext';
import React from 'react';

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <WorkerAuthProvider>
        <ChatProvider>
          <WorkerJobProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Index />} />
                <Route path="/about" element={<About />} />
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
                <Route path="/choose-account-type" element={<ChooseAccountType />} />

                {/* Payment Routes */}
                <Route path="/payment" element={<PaymentPage />} />
                <Route path="/payment-confirmation" element={<PaymentConfirmation />} />

                {/* Protected Client Routes */}
                <Route
                  path="/client/*"
                  element={
                    <RoleProtectedRoute role="client">
                      <Routes>
                        <Route index element={<Navigate to="dashboard" replace />} />
                        <Route path="dashboard" element={<ClientDashboard />} />
                        <Route path="dashboard/technician" element={<TechnicianDashboard />} />
                        <Route path="dashboard/carpentry" element={<CarpentryDashboard />} />
                        <Route path="dashboard/plumbing" element={<PlumbingDashboard />} />
                        <Route path="chat" element={<ChatPage />} />
                        <Route path="chat/:chatId" element={<ChatPage />} />
                      </Routes>
                    </RoleProtectedRoute>
                  }
                />

                {/* Protected Admin Routes */}
                <Route
                  path="/admin/*"
                  element={
                    // <RoleProtectedRoute role="admin">
                      <Routes>
                        <Route path="dashboard" element={<AdminDashboard />} />
                      </Routes>
                    // </RoleProtectedRoute>
                  }
                />

                {/* Worker Routes */}
                <Route path="/worker/*" element={
                  <ProtectedRoute>
                    <Routes>
                      <Route path="register" element={<WorkerRegistrationForm />} />
                      <Route path="login" element={<WorkerLogin />} />
                      <Route path="rejected" element={<Rejected />} />
                      <Route path="documents" element={<DocumentUpload />} />
                      <Route path="waiting-approval" element={<WaitingApproval />} />
                      <Route
                        path="dashboard/*"
                        element={
                          <ProtectedRoute requireVerification>
                            <React.Suspense fallback={<div>Loading...</div>}>
                              <React.Fragment>
                                <WorkerDashboard />
                              </React.Fragment>
                            </React.Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="availability"
                        element={
                          <ProtectedRoute requireVerification>
                            <React.Suspense fallback={<div>Loading...</div>}>
                              <AvailabilityPage />
                            </React.Suspense>
                          </ProtectedRoute>
                        }
                      />
                    </Routes>
                  </ProtectedRoute>
                } />

                {/* Service Dashboards */}
                <Route path="/dashboard/carpentry" element={<CarpentryDashboard />} />
                <Route path="/dashboard/technician" element={<TechnicianDashboard />} />
                <Route path="/dashboard/plumbing" element={<PlumbingDashboard />} />

                {/* Service Schedule Route */}
                <Route path="/service-schedule/:workerId" element={<ServiceSchedule />} />

                {/* Signup Routes */}
                <Route path="/worker/signup" element={<WorkerSignUp />} />
                <Route path="/client/signup" element={<ClientSignUp />} />

                {/* Chat Route */}
                <Route path="/chat" element={<ChatPage />} />
                <Route path="/chat/:chatId" element={<ChatPage />} />
                
                {/* Catch-all Route */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </WorkerJobProvider>
      </ChatProvider>
    </WorkerAuthProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
