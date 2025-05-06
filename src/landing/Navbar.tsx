import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogout = async () => {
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
    }
  };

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
          <Link to="/dashboard" className="text-base text-gray-600 hover:text-gray-900 transition-colors">
            Dashboard
          </Link>
        )}
      </nav>

      {/* Right Section */}
      <div className="flex items-center gap-4">
        <Link
          to="/join"
          className="text-white text-base bg-[#495E57] px-5 py-2 rounded-full hover:bg-opacity-90 transition-colors"
        >
          Work with Us
        </Link>
        {user ? (
          <div className="flex items-center gap-4">
            <span className="text-gray-700">Welcome, {user.email}</span>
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
              className="text-white text-base bg-[#FFD95F] px-5 py-2 rounded-full hover:bg-opacity-90 transition-colors"
            >
              Login
            </Link>
            <Link
              to="/signup"
              aria-label="Sign Up"
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <svg
                width="32"
                height="32"
                viewBox="0 0 35 35"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="text-gray-700"
              >
                <g clipPath="url(#clip0_471_11861)">
                  <path
                    d="M21.0322 18.5005H14.9677C13.9821 18.5016 13.0372 18.8937 12.3402 19.5907C11.6433 20.2876 11.2512 21.2326 11.25 22.2182V26.0005H24.75V22.2182C24.7488 21.2326 24.3567 20.2876 23.6598 19.5907C22.9628 18.8937 22.0179 18.5016 21.0322 18.5005Z"
                    fill="currentColor"
                  />
                  <path
                    d="M18 17C20.4853 17 22.5 14.9853 22.5 12.5C22.5 10.0147 20.4853 8 18 8C15.5147 8 13.5 10.0147 13.5 12.5C13.5 14.9853 15.5147 17 18 17Z"
                    fill="currentColor"
                  />
                </g>
                <circle cx="17.5" cy="17.5" r="17" stroke="currentColor" />
                <defs>
                  <clipPath id="clip0_471_11861">
                    <rect width="18" height="18" fill="white" transform="translate(9 8)" />
                  </clipPath>
                </defs>
              </svg>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};
