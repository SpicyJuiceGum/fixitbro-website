import React, { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Link } from "react-router-dom";

const WorkerLogin: React.FC = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle worker login logic here
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <div className="z-10">
        <Header />
      </div>
      <section className="flex-grow flex items-center justify-center py-12 px-4 bg-white">
        <div className="w-full max-w-xl bg-white rounded-[3rem] shadow-xl p-10 flex flex-col items-center relative">
          <h1 className="text-4xl font-bold text-center mb-2">Worker Log in</h1>
          <p className="text-lg font-light text-center mb-8">We're excited to work with you again!</p>
          <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
            <div>
              <label htmlFor="email" className="block text-gray-700 text-base mb-1">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-300"
                required
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-gray-700 text-base mb-1">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-300"
                required
              />
            </div>
            <div className="text-left mb-2">
              <Link to="/worker-forgot-password" className="text-base underline text-gray-800 hover:text-yellow-600">Forgot password?</Link>
            </div>
            <button type="submit" className="w-full bg-[#FFD95F] text-black rounded-full py-4 text-lg font-medium mt-2 hover:bg-opacity-90 transition-colors">Log in</button>
            <div className="flex items-center my-4">
              <div className="flex-grow border-t border-gray-300"></div>
              <span className="mx-4 text-gray-500">OR</span>
              <div className="flex-grow border-t border-gray-300"></div>
            </div>
            <button type="button" className="w-full flex items-center justify-center gap-3 border border-gray-300 rounded-full py-3 bg-white hover:bg-gray-50 transition-colors">
              <img
                src="https://codia-f2c.s3.us-west-1.amazonaws.com/image/2025-05-04/G1A26BdqqT.png"
                alt="Google logo"
                className="w-6 h-6"
              />
              <span className="text-base">Continue with your Google Account</span>
            </button>
          </form>
          <div className="mt-8 text-center text-base">
            Don't have an account?{' '}
            <Link to="/worker-application" className="font-bold underline">Sign up</Link>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default WorkerLogin; 