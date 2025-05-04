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
      
    </section>
  );
};
