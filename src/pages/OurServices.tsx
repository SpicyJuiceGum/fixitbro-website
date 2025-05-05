import React from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Link } from "react-router-dom";

const services = [
  {
    title: "Carpentry",
    description:
      "Skilled woodwork and repairs, from furniture fixes to home improvements.",
    image: "https://placehold.co/315x329",
  },
  {
    title: "Technician",
    description:
      "Expert troubleshooting and repair for electrical and electronic appliances.",
    image: "https://placehold.co/315x329",
  },
  {
    title: "Plumbing",
    description:
      "Reliable pipe installation, leak repairs, and drainage solutions.",
    image: "https://placehold.co/315x329",
  },
];

const OurServices = () => {
  return (
    <div className="w-full bg-white text-black font-['Inter']">
      <Header />
      {/* Hero Section */}
      <section className="pt-32 px-6 text-center max-w-3xl mx-auto">
        <h1 className="text-6xl font-black leading-tight mb-6">
          Select a Service to Get Started
        </h1>
        <p className="text-[25px] font-light">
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
            className="w-80 bg-white rounded-[40px] shadow-md relative"
          >
            <img
              src={service.image}
              alt={service.title}
              className="w-80 h-80 object-cover rounded-[40px]"
            />
            <div className="text-2xl mt-4 font-normal text-center">
              {service.title}
            </div>
            <p className="text-base font-light mt-2 mb-4 text-center px-4">
              {service.description}
            </p>
            <div className="flex justify-center mb-4">
              <button className="flex items-center gap-2 bg-lime-50 px-4 py-2 rounded-2xl shadow">
                <span className="text-sm text-gray-600">Get the service</span>
                <img
                  src="https://placehold.co/17x17"
                  alt="arrow"
                  className="rotate-180 w-4 h-4"
                />
              </button>
            </div>
          </div>
        ))}
      </section>
      <Footer />
    </div>
  );
};

export default OurServices;
