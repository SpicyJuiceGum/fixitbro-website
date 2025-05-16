import React, { useEffect } from 'react';
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/landing/sections/Footer";
import { Navbar } from '@/landing/Navbar';

const ClientDashboard = () => {
  const { user, userProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      await signOut();
      toast({
        title: "Success",
        description: "You have been logged out successfully!",
      });
      // Force a hard redirect to the login page
      window.location.href = "/login";
    } catch (error) {
      console.error("Logout error:", error);
      toast({
        title: "Error",
        description: "Failed to log out. Please try again.",
        variant: "destructive",
      });
    }
    const navigate = useNavigate();
    useEffect(() => {
      navigate('/our-services', { replace: true });
    }, [navigate]);
    return null;
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-b from-gray-100 to-white py-12">
        <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-xl mb-12 flex flex-col items-center">
          <h2 className="text-2xl font-semibold mb-8 text-center">Client Dashboard</h2>
          <div className="mb-4">
            <p className="text-gray-600">Welcome, {userProfile?.firstName} {userProfile?.lastName}</p>
            <p className="text-gray-600">Email: {user?.email}</p>
            <p className="text-gray-600">Role: {userProfile?.role}</p>
          </div>
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Client Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded">
                Request Service
              </button>
              <button className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded">
                View Service History
              </button>
              <button className="bg-purple-500 hover:bg-purple-600 text-white font-bold py-2 px-4 rounded">
                Manage Payments
              </button>
              <button className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded">
                View Scheduled Services
              </button>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="mt-4 bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded"
          >
            Logout
          </button>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ClientDashboard;