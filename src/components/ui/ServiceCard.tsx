import React from "react";
import { Link } from "react-router-dom";

interface ServiceCardProps {
  image: string;
  title: string;
  description: string;
  link: string;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
  image,
  title,
  description,
  link,
}) => {
  return (
    <div className="shadow-[0px_4px_4px_rgba(0,0,0,0.25)] w-[315px] text-left bg-white p-5 rounded-[40px]">
      <img src={image} className="w-full h-auto rounded-[40px]" alt={title} />
      <h3 className="text-2xl text-black mt-2.5">{title}</h3>
      <p className="text-base font-light text-black mt-[5px]">{description}</p>
      <Link
        to={link}
        className="inline-block text-[rgba(117,117,117,1)] bg-[#FBFFE4] mt-2.5 px-5 py-2.5 rounded-[18px] hover:bg-opacity-90 transition-colors"
      >
        Get the service
      </Link>
      <img src="https://cdn.builder.io/api/v1/image/assets/TEMP/0c6432db7a42306e7f85a4c6630c26055115a9d7?placeholderIfAbsent=true" className="w-[17px] h-[17px] ml-2.5" alt="Arrow" />
    </div>
  );
};
