import React, { useState } from 'react';
import { Navbar } from "@/landing/Navbar";
import { Footer } from "@/landing/sections/Footer";
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { UserRole } from "@/context/AuthContext";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: UserRole;
}

const SignUpForm: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    role: 'client'
  });
  const [isLoading, setIsLoading] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validateForm = (): boolean => {
    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords do not match",
        variant: "destructive",
      });
      return false;
    }

    if (formData.password.length < 8) {
      toast({
        title: "Error",
        description: "Password must be at least 8 characters long",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    
    try {
      await signUp(
        formData.email,
        formData.password,
        formData.firstName,
        formData.lastName,
        formData.role
      );
      toast({
        title: "Success",
        description: "Account created successfully!",
      });
      navigate("/");
    } catch (error: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
      let errorMessage = "Failed to create account. Please try again.";
      
      if (error.code === "auth/email-already-in-use") {
        errorMessage = "This email is already registered. Please use a different email or log in.";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Please enter a valid email address.";
      } else if (error.code === "auth/weak-password") {
        errorMessage = "Password is too weak. Please use a stronger password.";
      }

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#EDEFEE]">
      <div className="z-10">
        <Navbar />
      </div>
      <section className="flex-grow flex items-center justify-center py-8 px-4 bg-[#EDEFEE]">
        <div className="w-full max-w-md bg-[#495E57] rounded-2xl shadow-lg p-8 flex flex-col items-center">
          <h1 className="text-3xl font-bold text-center mb-1 text-white">Create Account</h1>
          <p className="text-base text-white text-center mb-6">Join us today! Please fill in your details</p>
          <form onSubmit={handleSubmit} className="w-full flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="firstName" className="block text-white text-sm mb-1">First Name</label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-[#F4CE14] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F4CE14] bg-white"
                  required
                  disabled={isLoading}
                />
              </div>
              <div>
                <label htmlFor="lastName" className="block text-white text-sm mb-1">Last Name</label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-[#F4CE14] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F4CE14] bg-white"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>
            <div>
              <label htmlFor="email" className="block text-white text-sm mb-1">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-[#F4CE14] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F4CE14] bg-white"
                required
                disabled={isLoading}
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-white text-sm mb-1">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-[#F4CE14] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F4CE14] bg-white"
                required
                disabled={isLoading}
              />
              <p className="text-xs text-[#F4CE14] mt-1">Password must be at least 8 characters long</p>
            </div>
            <div>
              <label htmlFor="confirmPassword" className="block text-white text-sm mb-1">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-[#F4CE14] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F4CE14] bg-white"
                required
                disabled={isLoading}
              />
            </div>
            <div>
              <label htmlFor="role" className="block text-white text-sm mb-1">Account Type</label>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-[#F4CE14] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F4CE14] bg-white"
                required
                disabled={isLoading}
              >
                <option value="client">Client</option>
                <option value="worker">Worker</option>
              </select>
              <p className="text-xs text-[#F4CE14] mt-1">Select your account type</p>
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#F4CE14] text-[#495E57] rounded-lg py-2.5 text-base font-medium hover:bg-[#EE9972] hover:text-white transition-colors"
            >
              {isLoading ? <LoadingSpinner /> : 'Create Account'}
            </button>
          </form>
          <div className="mt-6 text-center text-sm text-white">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-[#F4CE14] hover:text-[#EE9972]">Log in</Link>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default SignUpForm;
