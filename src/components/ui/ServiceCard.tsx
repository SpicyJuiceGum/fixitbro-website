import React from "react";
import { Link } from "react-router-dom";

interface ServiceCardProps {
  image: string;
  title: string;
  description: string;
  link?: string;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
  image,
  title,
  description,
  link,
}) => {
  return (
    <div className="w-[315px] text-left bg-white p-5 rounded-[40px] flex flex-col h-full">
      <img src={image} className="w-full h-auto rounded-[40px]" alt={title} />
      <h3 className="text-2xl text-black mt-2.5">{title}</h3>
      <p className="text-base font-light text-black mt-[5px]">{description}</p>
      <div className="flex-1" />
      {link && (
        <Link
          to={link}
          className="inline-flex items-center bg-[#FFD95F] text-black font-bold mt-4 px-4 py-4 rounded-[14px] hover:bg-opacity-90 transition-colors shadow-[0_3px_10px_rgb(0,0,0,0.2)]"
          style={{ alignSelf: "flex-start" }}
        >
          Get the service
          <img src="https://cdn.builder.io/api/v1/image/assets/TEMP/0c6432db7a42306e7f85a4c6630c26055115a9d7?placeholderIfAbsent=true" className="w-[17px] h-[17px] ml-2" alt="Arrow" />
        </Link>
      )}
    </div>
  );
};
