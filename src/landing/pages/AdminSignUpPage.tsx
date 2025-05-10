import React from 'react';
import { Navbar } from "@/landing/Navbar";
import { Footer } from "@/landing/sections/Footer";
import AdminSignUpForm from "@/components/Admin/AdminSignUpForm";

const AdminSignUpPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">
        <AdminSignUpForm />
      </main>
      <Footer />
    </div>
  );
};

export default AdminSignUpPage; 