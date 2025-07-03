import { Link } from "react-router-dom";
import { Navbar } from "@/landing/Navbar";
import { Footer } from "@/landing/sections/Footer";

const ChooseAccountType = () => (
  <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#FFFBEA] via-[#F8F8F8] to-[#E8F0FE]">
    <Navbar />
    <main className="flex-grow flex flex-col items-center justify-center py-12">
      <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 tracking-tight text-center drop-shadow-sm">
        Choose Your Account Type
      </h1>
      <p className="mb-12 text-lg text-gray-600 text-center max-w-xl">
        Select how you want to use FixItBro and get started in just a few clicks.
      </p>
      <div className="flex flex-col md:flex-row gap-10 md:gap-20 items-center justify-center">
        {/* Worker Card */}
        <Link
          to="/worker/signup"
          className="group bg-white border-2 border-yellow-300 hover:border-yellow-400 shadow-xl hover:shadow-2xl rounded-2xl px-10 py-10 flex flex-col items-center transition-all duration-200 w-80 cursor-pointer focus:outline-none focus:ring-4 focus:ring-yellow-200"
        >
          <div className="bg-yellow-400 group-hover:bg-yellow-500 text-white rounded-full p-4 mb-6 shadow-lg transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 32 32" className="w-12 h-12">
              <rect width="32" height="32" rx="16" fill="currentColor"/>
              <path d="M16 18c2.67 0 8 1.34 8 4v2H8v-2c0-2.66 5.33-4 8-4Zm0-2a4 4 0 100-8 4 4 0 000 8Z" fill="#fff"/>
            </svg>
          </div>
          <div className="text-2xl font-bold text-gray-900 mb-2">Sign Up as Worker</div>
          <div className="text-gray-600 text-base text-center mb-3">For skilled Blue-collar workers (carpenters, technicians, plumbers, etc.)</div>
          <span className="mt-2 text-yellow-500 font-semibold group-hover:underline">Get Started &rarr;</span>
        </Link>
        {/* Client Card */}
        <Link
          to="/client/signup"
          className="group bg-white border-2 border-green-400 hover:border-green-500 shadow-xl hover:shadow-2xl rounded-2xl px-10 py-10 flex flex-col items-center transition-all duration-200 w-80 cursor-pointer focus:outline-none focus:ring-4 focus:ring-green-200"
        >
          <div className="bg-green-500 group-hover:bg-green-600 text-white rounded-full p-4 mb-6 shadow-lg transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 32 32" className="w-12 h-12">
              <rect width="32" height="32" rx="16" fill="currentColor"/>
              <path d="M16 18c2.67 0 8 1.34 8 4v2H8v-2c0-2.66 5.33-4 8-4Zm0-2a4 4 0 100-8 4 4 0 000 8Z" fill="#fff"/>
            </svg>
          </div>
          <div className="text-2xl font-bold text-gray-900 mb-2">Sign Up as Client</div>
          <div className="text-gray-600 text-base text-center mb-3">For homeowners and customers looking for services</div>
          <span className="mt-2 text-green-500 font-semibold group-hover:underline">Get Started &rarr;</span>
        </Link>
      </div>
    </main>
    <Footer />
  </div>
);

export default ChooseAccountType; 