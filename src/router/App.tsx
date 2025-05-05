import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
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
import Dashboard from '../landing/pages/Dashboard';
import WorkerApplication from '../landing/pages/WorkerApplication';

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/about" element={<About />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/our-services" element={<OurServices />} />
          <Route path="/features" element={<Features />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/help" element={<Help />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/worker-application" element={<WorkerApplication />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
