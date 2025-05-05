import React, { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

const WorkerApplication: React.FC = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle worker application logic here
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <div className="z-10">
        <Header />
      </div>
      <section className="flex-grow flex items-center justify-center py-12 px-4 bg-white">
        <div className="w-full max-w-xl bg-white rounded-[3rem] shadow-xl p-10 flex flex-col items-center relative">
          <h1 className="text-3xl md:text-4xl font-bold text-center mb-2">Worker Sign up</h1>
          <p className="text-base md:text-lg font-light text-center mb-4">Already have an account? <a href="/worker-login" className="underline font-medium">Log in</a></p>
          <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <label htmlFor="firstName" className="block text-gray-700 text-base mb-1">Given Name</label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-300"
                  required
                />
              </div>
              <div className="flex-1">
                <label htmlFor="lastName" className="block text-gray-700 text-base mb-1">Last Name</label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-300"
                  required
                />
              </div>
            </div>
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
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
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
              <div className="flex-1">
                <label htmlFor="confirmPassword" className="block text-gray-700 text-base mb-1">Confirm your Password</label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-300"
                  required
                />
              </div>
            </div>
            <div className="text-gray-500 text-sm mb-2">Use 8 or more characters with a mix of letters, numbers & symbols</div>
            <div className="text-xs text-center underline text-gray-700 mb-2">By creating an account, you agree to the Terms and Conditions and Privacy Policy.</div>
            <button type="submit" className="w-full bg-[#FFD95F] text-black rounded-full py-4 text-lg font-medium mt-2 hover:bg-opacity-90 transition-colors">Sign In</button>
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
              <span className="text-base">Sign up with your Google Account</span>
            </button>
          </form>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default WorkerApplication; 