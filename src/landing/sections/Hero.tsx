import React from "react";
import { Link } from "react-router-dom";

export const Hero = () => {
  return (
    <section className="relative text-center pt-10">
      <div className="relative w-full">
        <img
          src="https://cdn.builder.io/api/v1/image/assets/TEMP/8b129d1901fb69dbde45f677ca6d68324bc850bd?placeholderIfAbsent=true"
          className="w-full h-auto rounded-[24px]"
          alt="Hero Image"
        />
        <div className="absolute inset-0 bg-black bg-opacity-40 rounded-[24px]" />
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-4xl md:text-6xl font-black text-[#FFD95F] mt-2 drop-shadow-2xl max-w-3xl leading-tight">
            Bringing Home Repair Services Closer to You
          </div>
          <Link
            to="/our-services"
            className="inline-block text-white text-base md:text-lg bg-[#495E57] mt-6 px-8 py-3 rounded-[40px] hover:bg-opacity-90 transition-colors font-semibold shadow-md"
          >
            Book an appointment
          </Link>
        </div>
      </div>
      <div className="flex flex-col items-center mt-10">
        <div className="text-3xl md:text-4xl font-extrabold text-black leading-tight mb-1">
          Services for All <br /> Your Needs.
        </div>
        <div className="text-base md:text-xl font-light text-black max-w-2xl text-center mt-1 mb-1">
          Reliable Home Repairs, Just a Click Away. Your Trusted Home Service Starts Here.
        </div>
      </div>
    </section>
  );
};

