import React, { useState, useEffect } from "react";
import { Navbar } from "@/landing/Navbar";
import { Footer } from "@/landing/sections/Footer";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import LoadingPage from '@/components/ui/LoadingPage';

interface FormData {
  email: string;
  password: string;
}

const Login: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    email: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const { signIn, userProfile, isLoading: authLoading, error: authError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || null;
  const { toast } = useToast();

  // Debug logs for authentication state
  useEffect(() => {
    console.log('Auth State:', {
      userProfile,
      authLoading,
      role: userProfile?.role
    });
  }, [userProfile, authLoading]);

  // Handle redirection when userProfile changes
  useEffect(() => {
    const handleRedirection = async () => {
      if (!authLoading && userProfile) {
        // If redirected from a protected page, go there after login
        if (from) {
          navigate(from);
          return;
        }
        console.log('Attempting redirection for role:', userProfile.role);
        switch (userProfile.role) {
          case 'admin':
            console.log('Redirecting to admin dashboard');
            navigate('/admin-dashboard');
            break;
          case 'worker':
            console.log('Checking worker verification status');
            if (!userProfile.isVerified) {
              console.log('Worker not verified, redirecting to documents page');
              navigate('/worker/documents');
            } else {
              console.log('Worker verified, redirecting to dashboard');
              navigate('/worker-dashboard');
            }
            break;
          case 'client':
            console.log('Redirecting to our services');
            navigate('/our-services');
            break;
          default:
            console.log('Redirecting to home page');
            navigate('/');
        }
      }
    };

    handleRedirection();
  }, [userProfile, authLoading, navigate, from]);

  // Show error toast if auth error exists
  useEffect(() => {
    if (authError) {
      toast({
        title: "Warning",
        description: authError,
        variant: "destructive",
      });
    }
  }, [authError, toast]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      console.log('Attempting login...');
      const result = await signIn(formData.email, formData.password);
      console.log('Login successful:', result);
      
      toast({
        title: "Success",
        description: "Logged in successfully!",
      });
    } catch (error: any) {
      console.error('Login error:', error);
      let errorMessage = "Failed to log in. Please try again.";
      
      if (error.code === "auth/user-not-found" || error.code === "auth/wrong-password") {
        errorMessage = "Invalid email or password.";
      } else if (error.code === "auth/too-many-requests") {
        errorMessage = "Too many failed attempts. Please try again later.";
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

  if (isLoading) {
    return <LoadingPage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#EDEFEE]">
      <div className="z-10">
        <Navbar />
      </div>
      <section className="flex-grow flex items-center justify-center py-8 px-4 bg-[#EDEFEE]">
        <div className="w-full max-w-md bg-[#495E57] rounded-2xl shadow-lg p-8 flex flex-col items-center">
          <h1 className="text-3xl font-bold text-center mb-1 text-white">Log in</h1>
          <p className="text-base text-white text-center mb-6">Welcome back! Please enter your details</p>
          <form onSubmit={handleSubmit} className="w-full flex flex-col gap-3">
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
            </div>
            <div className="text-right mb-2">
              <Link to="/forgot-password" className="text-sm underline text-[#F4CE14] hover:text-[#EE9972]">Forgot password?</Link>
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#F4CE14] text-[#495E57] rounded-lg py-2.5 text-base font-medium hover:bg-[#EE9972] hover:text-white transition-colors"
            >
              {'Log in'}
            </button>
          </form>
          <div className="mt-6 text-center text-sm text-white">
            Don't have an account?{' '}
            <Link to="/signup" className="font-medium text-[#F4CE14] hover:text-[#EE9972]">Sign up</Link>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Login; 