import React from "react";
import { Link } from "react-router-dom";

export const Hero = () => {
  return (
    <section className="relative text-center pt-10">
      <div className="relative w-full">
        <img
          src="https://cdn.builder.io/api/v1/image/assets/TEMP/8b129d1901fb69dbde45f677ca6d68324bc850bd?placeholderIfAbsent=true"
          className="w-full h-auto rounded-[90px]"
          alt="Hero Image"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-[82px] font-black text-[#FFD95F] mt-5 max-md:text-[64px] max-sm:text-5xl drop-shadow-2xl">
            Bringing Home Repair Services Closer to You
          </div>
          <Link
            to="/book"
            className="inline-block text-black text-[17px] bg-[#FFD95F] mt-8 px-10 py-5 rounded-[44px] hover:bg-opacity-90 transition-colors"
          >
            Book an appointment
          </Link>
        </div>
      </div>
      <div className="flex flex-col items-center mt-16">
        <div className="text-5xl font-extrabold text-black leading-tight mb-4">
          Services for All <br /> Your Needs.
        </div>
        <div className="text-xl font-light text-black max-w-2xl text-center mt-2 mb-8">
          Reliable Home Repairs, Just a Click Away. Your Trusted Home Service Starts Here.
        </div>
        <div className="inline-block bg-gray-100 text-black-500 text-base font-medium px-5 py-2.5 rounded-xl select-none cursor-default mb-8">
          See available services
        </div>
      </div>
    </section>
  );
};
