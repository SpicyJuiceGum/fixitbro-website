import React from "react";
import { Link } from "react-router-dom";

export const Header = () => {
  return (
    <header className="flex items-center justify-between shadow-[0px_517px_145px_0px_rgba(0,0,0,0.00),0px_331px_132px_0px_rgba(0,0,0,0.01),0px_186px_112px_0px_rgba(0,0,0,0.05),0px_83px_83px_0px_rgba(0,0,0,0.09),0px_21px_46px_0px_rgba(0,0,0,0.10)] bg-white px-10 py-5 max-md:flex-col max-md:items-start max-sm:px-5 max-sm:py-2.5">
      <Link to="/">
        <img src="https://cdn.builder.io/api/v1/image/assets/TEMP/bd3fb6f936e8cd5d0beb9aef038d429e14df625a?placeholderIfAbsent=true" className="w-[196px] h-24" alt="FixItBro Logo" />
      </Link>

      <nav className="flex gap-[47px] max-md:flex-col max-md:gap-2.5">
        <Link to="/services" className="text-[17px] text-[rgba(117,117,117,1)]">
          Our Services
        </Link>
        <Link to="/reviews" className="text-[17px] text-[rgba(117,117,117,1)]">
          Reviews
        </Link>
        <Link to="/about" className="text-[17px] text-[rgba(117,117,117,1)]">
          About us
        </Link>
        <Link
          to="/dashboard"
          className="text-[17px] text-[rgba(117,117,117,1)]"
        >
          Dashboard
        </Link>
      </nav>

      <div className="flex items-center gap-2.5">
        <Link
          to="/join"
          className="text-white text-xl bg-[#495E57] px-5 py-2.5 rounded-[65px] hover:bg-opacity-90 transition-colors"
        >
          Work with Us
        </Link>
        <img src="https://cdn.builder.io/api/v1/image/assets/TEMP/073e47ec3b20c420b95b4f0a0a0791ba80539d2a?placeholderIfAbsent=true" className="w-[18px] h-3.5 -rotate-45" alt="Arrow" />
      </div>

      <div>
        <button aria-label="Profile" className="p-2">
          <svg
            width="35"
            height="35"
            viewBox="0 0 35 35"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g clipPath="url(#clip0_471_11861)">
              <path
                d="M21.0322 18.5005H14.9677C13.9821 18.5016 13.0372 18.8937 12.3402 19.5907C11.6433 20.2876 11.2512 21.2326 11.25 22.2182V26.0005H24.75V22.2182C24.7488 21.2326 24.3567 20.2876 23.6598 19.5907C22.9628 18.8937 22.0179 18.5016 21.0322 18.5005Z"
                fill="#45474B"
              />
              <path
                d="M18 17C20.4853 17 22.5 14.9853 22.5 12.5C22.5 10.0147 20.4853 8 18 8C15.5147 8 13.5 10.0147 13.5 12.5C13.5 14.9853 15.5147 17 18 17Z"
                fill="#45474B"
              />
            </g>
            <circle cx="17.5" cy="17.5" r="17" stroke="#45474B" />
            <defs>
              <clipPath id="clip0_471_11861">
                <rect
                  width="18"
                  height="18"
                  fill="white"
                  transform="translate(9 8)"
                />
              </clipPath>
            </defs>
          </svg>
        </button>
      </div>
    </header>
  );
};
