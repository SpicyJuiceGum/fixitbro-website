import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';

export const WaitingApproval: React.FC = () => {
  const navigate = useNavigate();

  // Listen for dashboard refresh events
  useEffect(() => {
    const handleDashboardRefresh = (event: CustomEvent) => {
      console.log('Dashboard refresh event received:', event.detail);
      // Refresh the page to show updated status
      window.location.reload();
    };

    window.addEventListener('dashboardRefresh', handleDashboardRefresh);
    return () => window.removeEventListener('dashboardRefresh', handleDashboardRefresh);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f8f8]">
      <Navbar />
      <main className="flex-grow flex items-center justify-center py-8">
        <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl px-8 py-8 text-center">
          <h1 className="text-3xl font-semibold mb-4">Account Under Review</h1>
          <p className="text-gray-600 mb-6">
            Your account is currently being reviewed by our team. This process usually takes 1-2 business days.
            We'll notify you via email once your account has been verified.
          </p>
          <div className="space-y-4">
            <button
              onClick={() => navigate('/worker/documents')}
              className="w-full py-3 rounded-xl bg-blue-500 text-white hover:bg-blue-600 font-bold text-lg shadow transition"
            >
              Resubmit Documents
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full py-3 rounded-xl border border-gray-300 hover:bg-gray-50 text-gray-700 font-bold text-lg shadow transition"
            >
              Return to Home
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}; 