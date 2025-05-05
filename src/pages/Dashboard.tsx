import React from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

const Dashboard = () => {
  return (
    <div className="w-full bg-white text-black">
      <Header />
      <main className="min-h-screen pt-32 px-6">
        <h1 className="text-4xl font-bold text-center mb-8">Dashboard</h1>
        <p className="text-center text-lg mb-12">Coming soon...</p>
      </main>
      <Footer />
    </div>
  );
};

export default Dashboard; 