import React, { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle forgot password logic here
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <div className="z-10">
        <Header />
      </div>
      <section className="flex-grow flex items-center justify-center py-12 px-4 bg-white">
        <div className="w-full max-w-xl bg-white rounded-[3rem] shadow-xl p-10 flex flex-col items-center relative">
          <h1 className="text-4xl font-bold text-center mb-2">Forgot Password</h1>
          <p className="text-lg font-light text-center mb-8">Enter your email address</p>
          <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
            <div>
              <label htmlFor="email" className="block text-gray-700 text-base mb-1">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-300"
                required
              />
            </div>
            <button type="submit" className="w-full bg-[#FFD95F] text-black rounded-full py-4 text-lg font-medium mt-2 hover:bg-opacity-90 transition-colors">Continue</button>
          </form>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default ForgotPassword; 