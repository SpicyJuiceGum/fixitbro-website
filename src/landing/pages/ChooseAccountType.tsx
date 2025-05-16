import { Link } from "react-router-dom";
import { Navbar } from "@/landing/Navbar";
import { Footer } from "@/landing/sections/Footer";

const ChooseAccountType = () => (
  <div className="min-h-screen flex flex-col bg-[#f8f8f8]">
    <Navbar />
    <main className="flex-grow flex flex-col items-center justify-center">
      <h1 className="text-3xl font-bold mb-8">Choose Account Type</h1>
      <div className="flex gap-8">
        <Link
          to="/worker/signup"
          className="bg-yellow-400 hover:bg-yellow-500 text-white font-bold py-6 px-12 rounded-xl text-2xl shadow transition"
        >
          Sign Up as Worker
        </Link>
        <Link
          to="/client/signup"
          className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-6 px-12 rounded-xl text-2xl shadow transition"
        >
          Sign Up as Client
        </Link>
      </div>
    </main>
    <Footer />
  </div>
);

export default ChooseAccountType; 