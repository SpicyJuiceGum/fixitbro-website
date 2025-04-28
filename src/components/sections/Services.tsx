import React from "react";
import { ServiceCard } from "../ui/ServiceCard";
import { Link } from "react-router-dom";

export const Services = () => {
  const services = [
    {
      image: "https://cdn.builder.io/api/v1/image/assets/TEMP/83b73e0bab97db16eb10d557a48d88cddb0715a3?placeholderIfAbsent=true",
      title: "Carpentry",
      description:
        "Skilled woodwork and repairs, from furniture fixes to home improvements.",
      link: "/services/carpentry",
    },
    {
      image: "https://cdn.builder.io/api/v1/image/assets/TEMP/a49e017dc7543f730eaa4a50ce7a024d883ef46c?placeholderIfAbsent=true",
      title: "Technician",
      description:
        "Expert troubleshooting and repair for electrical and electronic appliances.",
      link: "/services/technician",
    },
    {
      image: "https://cdn.builder.io/api/v1/image/assets/TEMP/f94529bd55e0cbe03d60909bb34877c94e95be8e?placeholderIfAbsent=true",
      title: "Plumbing",
      description:
        "Reliable pipe installation, leak repairs, and drainage solutions.",
      link: "/services/plumbing",
    },
  ];

  return (
    <section className="text-center mt-[50px]">
      <h2 className="text-[56px] font-bold text-black max-sm:text-[40px]">
        Services for All Your Needs.
      </h2>
      <div className="flex justify-center gap-5 mt-[30px] max-md:flex-col max-md:items-center">
        {services.map((service, index) => (
          <ServiceCard key={index} {...service} />
        ))}
      </div>
      <Link
        to="/services"
        className="inline-block text-black bg-[#EEEAEA] mt-5 px-5 py-2.5 rounded-xl hover:bg-opacity-90 transition-colors"
      >
        See available services
      </Link>
    </section>
  );
};
