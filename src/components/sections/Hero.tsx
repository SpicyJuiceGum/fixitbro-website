import React from "react";
import { Link } from "react-router-dom";

export const Hero = () => {
  return (
    <section className="relative text-center">
      <img
        src="https://cdn.builder.io/api/v1/image/assets/TEMP/8b129d1901fb69dbde45f677ca6d68324bc850bd?placeholderIfAbsent=true"
        className="w-full h-auto rounded-[90px]"
        alt="Hero Image"
      />
      <div className="text-[82px] font-black text-black mt-5 max-md:text-[64px] max-sm:text-5xl">
        Bringing Home Repair Services Closer to You
      </div>
      <div className="text-xl font-light text-black mt-2.5">
        Reliable Home Repairs, Just a Click Away. Your Trusted Home Service
        Starts Here.
      </div>
      <Link
        to="/book"
        className="inline-block text-black text-[17px] bg-[#FFD95F] mt-5 px-10 py-5 rounded-[44px] hover:bg-opacity-90 transition-colors"
      >
        Book an appointment
      </Link>
      <div className="absolute left-1/2 transform -translate-x-1/2 top-[90%]">
        <svg
          width="73"
          height="74"
          viewBox="0 0 73 74"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <ellipse cx="36.5" cy="37" rx="36.5" ry="37" fill="#FBFFE4" />
          <path
            d="M54.3008 37.0586L25.7006 25.7006"
            stroke="#B3B3B3"
            strokeWidth="2"
          />
        </svg>
      </div>
    </section>
  );
};
