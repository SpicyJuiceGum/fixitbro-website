import { useState, useEffect } from 'react';
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import LoadingPage from '@/components/ui/LoadingPage';
import { useWorkerAuth } from '@/context/WorkerAuthContext';
import { NewChatButton } from "@/components/chat/NewChatButton";

export const Navbar = () => {
  const { user, userProfile, logout } = useAuth();
  const { worker } = useWorkerAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Set loading to false once user profile is loaded
  useEffect(() => {
    setLoading(false);
  }, [userProfile, worker]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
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
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (isLoggingOut) {
    return <LoadingPage />;
  }

  return (
    <header className="flex items-center justify-between shadow-2xl bg-white px-2 py-1">
      {/* Logo - Left */}
      <div className="flex-shrink-0">
        <Link to="/">
          <img 
            src="https://cdn.builder.io/api/v1/image/assets/TEMP/bd3fb6f936e8cd5d0beb9aef038d429e14df625a?placeholderIfAbsent=true" 
            className="w-[196px] h-16 object-contain" 
            alt="FixItBro Logo" 
          />
        </Link>
      </div>

      {/* Navigation - Center */}
      <nav className="flex items-center justify-right gap-8 flex-1">
        <Link to="/our-services" className="text-base text-gray-600 hover:text-gray-900 transition-colors">
          Our Services
        </Link>
        <Link to="/reviews" className="text-base text-gray-600 hover:text-gray-900 transition-colors">
          Reviews
        </Link>
        <Link to="/about" className="text-base text-gray-600 hover:text-gray-900 transition-colors">
          About us
        </Link>
        {user && (
          <Link
            to={
              userProfile?.role === 'worker' && worker && 
                (worker.documents?.length > 0)
                ? '/worker/waiting-approval'
                : userProfile?.role === 'worker'
                ? '/worker/document-upload'
                : userProfile?.role === 'admin'
                ? '/admin/dashboard'
                : '/client/dashboard'
            }
            className="text-base text-gray-600 hover:text-gray-900 transition-colors"
          >
            {loading ? (
              <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <div className="flex items-center">
                Dashboard
              </div>
            )}
          </Link>
        )}
      </nav>

      {/* Right Section */}
      <div className="flex items-center gap-4">
        {user ? (
          <div className="flex items-center gap-4">
            <span className="text-gray-700">Welcome, {user.email}</span>
            <NewChatButton variant="icon" className="text-gray-600 hover:text-gray-900 transition-colors" />
            <button
              onClick={handleLogout}
              className="text-white text-base bg-red-500 px-5 py-2 rounded-full hover:bg-opacity-90 transition-colors"
            >
              Logout
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Link
              to="/login"
              className="flex items-center gap-2 text-black text-base bg-[#FFD95F] px-5 py-2 rounded-full hover:bg-opacity-90 transition-colors"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="text-black"
              >
                <path
                  d="M10 0C4.48 0 0 4.48 0 10C0 15.52 4.48 20 10 20C15.52 20 20 15.52 20 10C20 4.48 15.52 0 10 0ZM10 3C12.87 3 15.19 5.32 15.19 8.19C15.19 11.06 12.87 13.38 10 13.38C7.13 13.38 4.81 11.06 4.81 8.19C4.81 5.32 7.13 3 10 3ZM10 17.2C7.5 17.2 5.29 15.92 4 13.96C4.03 11.99 8 10.9 10 10.9C11.99 10.9 15.97 11.99 16 13.96C14.71 15.92 12.5 17.2 10 17.2Z"
                  fill="currentColor"
                />
              </svg>
              Login
            </Link>
            <Link
              to="/choose-account-type"
              className="flex items-center gap-2 text-black text-base bg-[#FFD95F] px-5 py-2 rounded-full hover:bg-opacity-90 transition-colors"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="text-black"
              >
                <path
                  d="M10 0C4.48 0 0 4.48 0 10C0 15.52 4.48 20 10 20C15.52 20 20 15.52 20 10C20 4.48 15.52 0 10 0ZM15 11H11V15H9V11H5V9H9V5H11V9H15V11Z"
                  fill="currentColor"
                />
              </svg>
              Create Account
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};
