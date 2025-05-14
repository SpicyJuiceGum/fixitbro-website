import React from 'react';
import { Navbar } from "@/landing/Navbar";
import { Footer } from "@/landing/sections/Footer";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const services = [
  {
    title: "Carpentry",
    description:
      "Skilled woodwork and repairs, from furniture fixes to home improvements.",
    image: "carpentry.jpg",
    link: "/dashboard/carpentry"
  },
  {
    title: "Technician",
    description:
      "Expert troubleshooting and repair for electrical and electronic appliances.",
    image: "technician.jpg",
    link: "/dashboard/technician"
  },
  {
    title: "Plumbing",
    description:
      "Reliable pipe installation, leak repairs, and drainage solutions.",
    image: "plumbing.jpg",
    link: "/dashboard/plumbing"
  },
];

const OurServices: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleServiceClick = (link: string) => {
    if (!user) {
      navigate('/login', { state: { from: link } });
    } else {
      navigate(link);
    }
  };

  return (
    <div className="w-full bg-white text-black">
      <Navbar />
      {/* Hero Section */}
      <section className="pt-20 px-6 text-center max-w-3xl mx-auto">
        <h1 className="text-6xl font-black leading-tight mb-4">
          Select a Service to Get Started
        </h1>
        <p className="text-[24px] font-light">
          Choose the right expert for your home repair needs. Whether it's
          woodwork, electrical fixes, or plumbing solutions, our skilled
          professionals are ready to help.
        </p>
      </section>

      {/* Service Cards */}
      <section className="mt-16 mb-20 flex flex-wrap justify-center gap-20 px-9">
        {services.map((service, index) => (
          <div
            key={index}
            className={`w-80 rounded-[24px] shadow-md relative ${
              index === 0 ? 'bg-[#FFD95F]' : index === 1 ? 'bg-[#495E57] text-white' : 'bg-[#FBFFE4]'
            }`}
          >
            <img
              src={service.image}
              alt={service.title}
              className="w-80 h-80 object-cover rounded-[24px]"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = "https://via.placeholder.com/315x329?text=Service+Image";
              }}
            />
            <div className="text-3xl mt-4 font-bold text-center">
              {service.title}
            </div>
            <p className="text-base font-light mt-2 mb-4 text-center px-4">
              {service.description}
            </p>
            <div className="flex justify-center mb-4">
              {!user ? (
                <button
                  className={`flex items-center gap-2 px-4 py-2 rounded-2xl shadow font-bold transition-colors opacity-70 cursor-not-allowed bg-gray-300 text-gray-500`}
                  disabled
                  title="You must log in to schedule a worker"
                >
                  <span className="text-sm">Log in to schedule</span>
                </button>
              ) : (
                <button
                  onClick={() => navigate(service.link)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-2xl shadow font-bold transition-colors
                    ${index === 0 ? 'bg-[#495E57] text-white hover:bg-[#3a4844]' :
                      index === 1 ? 'bg-[#FFD95F] text-black hover:bg-yellow-300' :
                      'bg-[#495E57] text-white hover:bg-[#3a4844]'}
                  `}
                >
                  <span className="text-sm">Get the service</span>
                  <svg
                    width="20"
                    height="19"
                    viewBox="0 0 17 17"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M8.5 0L7.09 1.41L12.67 7H0V9H12.67L7.09 14.59L8.5 16L16 8.5L8.5 0Z"
                      fill="#666666"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>
        ))}
      </section>
      <Footer />
    </div>
  );
};

export default OurServices;
