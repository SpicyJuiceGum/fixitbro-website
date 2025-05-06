import React, { useState } from "react";
import { Navbar } from "@/landing/Navbar";
import { Footer } from "@/landing/sections/Footer";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/use-toast";

const Login: React.FC = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      await signIn(formData.email, formData.password);
      toast({
        title: "Success",
        description: "You have been logged in successfully!",
      });
      navigate("/dashboard"); // Redirect to dashboard after successful login
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to log in. Please check your credentials.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <div className="z-10">
        <Navbar />
      </div>
      <section className="flex-grow flex items-center justify-center py-12 px-4 bg-white">
        <div className="w-full max-w-xl bg-white rounded-[3rem] shadow-xl p-10 flex flex-col items-center relative">
          <h1 className="text-4xl font-bold text-center mb-2">Log in</h1>
          <p className="text-lg font-light text-center mb-8">We're so excited to see you again!</p>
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
                disabled={isLoading}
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
                disabled={isLoading}
              />
            </div>
            <div className="text-left mb-2">
              <Link to="/forgot-password" className="text-base underline text-gray-800 hover:text-yellow-600">Forgot password?</Link>
            </div>
            <button 
              type="submit" 
              className="w-full bg-[#FFD95F] text-black rounded-full py-4 text-lg font-medium mt-2 hover:bg-opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? "Logging in..." : "Log in"}
            </button>
            <div className="flex items-center my-4">
              <div className="flex-grow border-t border-gray-300"></div>
              <span className="mx-4 text-gray-500">OR</span>
              <div className="flex-grow border-t border-gray-300"></div>
            </div>
            <button 
              type="button" 
              className="w-full flex items-center justify-center gap-3 border border-gray-300 rounded-full py-3 bg-white hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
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
            <Link to="/signup" className="font-bold underline">Sign up</Link>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Login; 