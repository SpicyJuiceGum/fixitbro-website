import React from 'react';
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { Navbar } from "@/landing/Navbar";
import { Footer } from "@/landing/sections/Footer";

const AdminDashboard = () => {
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
      navigate("/");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to log out. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          {/* Welcome Section */}
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Welcome, {userProfile?.firstName} {userProfile?.lastName}</h1>
            <p className="text-gray-600 mt-1">Admin Dashboard</p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900">Total Workers</h3>
              <p className="text-3xl font-bold text-[#FFD95F] mt-2">24</p>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900">Active Jobs</h3>
              <p className="text-3xl font-bold text-[#FFD95F] mt-2">12</p>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900">Total Clients</h3>
              <p className="text-3xl font-bold text-[#FFD95F] mt-2">156</p>
            </div>
          </div>

          {/* Admin Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Worker Management */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Worker Management</h2>
              <div className="space-y-3">
                <button className="w-full bg-[#FFD95F] text-black rounded-lg py-2.5 text-base font-medium hover:bg-opacity-90 transition-colors">
                  View All Workers
                </button>
                <button className="w-full bg-white border border-[#FFD95F] text-black rounded-lg py-2.5 text-base font-medium hover:bg-gray-50 transition-colors">
                  Add New Worker
                </button>
                <button className="w-full bg-white border border-[#FFD95F] text-black rounded-lg py-2.5 text-base font-medium hover:bg-gray-50 transition-colors">
                  Worker Applications
                </button>
              </div>
            </div>

            {/* Service Management */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Service Management</h2>
              <div className="space-y-3">
                <button className="w-full bg-[#FFD95F] text-black rounded-lg py-2.5 text-base font-medium hover:bg-opacity-90 transition-colors">
                  Manage Services
                </button>
                <button className="w-full bg-white border border-[#FFD95F] text-black rounded-lg py-2.5 text-base font-medium hover:bg-gray-50 transition-colors">
                  Service Categories
                </button>
                <button className="w-full bg-white border border-[#FFD95F] text-black rounded-lg py-2.5 text-base font-medium hover:bg-gray-50 transition-colors">
                  Pricing Settings
                </button>
              </div>
            </div>

            {/* Reports & Analytics */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Reports & Analytics</h2>
              <div className="space-y-3">
                <button className="w-full bg-[#FFD95F] text-black rounded-lg py-2.5 text-base font-medium hover:bg-opacity-90 transition-colors">
                  View Reports
                </button>
                <button className="w-full bg-white border border-[#FFD95F] text-black rounded-lg py-2.5 text-base font-medium hover:bg-gray-50 transition-colors">
                  Financial Reports
                </button>
                <button className="w-full bg-white border border-[#FFD95F] text-black rounded-lg py-2.5 text-base font-medium hover:bg-gray-50 transition-colors">
                  Performance Metrics
                </button>
              </div>
            </div>

            {/* System Settings */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">System Settings</h2>
              <div className="space-y-3">
                <button className="w-full bg-[#FFD95F] text-black rounded-lg py-2.5 text-base font-medium hover:bg-opacity-90 transition-colors">
                  General Settings
                </button>
                <button className="w-full bg-white border border-[#FFD95F] text-black rounded-lg py-2.5 text-base font-medium hover:bg-gray-50 transition-colors">
                  User Management
                </button>
                <button 
                  onClick={handleLogout}
                  className="w-full bg-red-500 text-white rounded-lg py-2.5 text-base font-medium hover:bg-red-600 transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AdminDashboard; 