import React from "react";
import { Link } from "react-router-dom";

export const Footer = () => {
  return (
    <footer className="flex items-center justify-between bg-[#FBFFE4] p-10 max-md:flex-col max-md:items-center max-sm:p-5">
      <Link to="/">
        <img src="https://cdn.builder.io/api/v1/image/assets/TEMP/e2182b28976586a6e7ea978b4f05e3e9ebc5dbe1?placeholderIfAbsent=true" className="w-[116px] h-[57px]" alt="FixItBro Logo" />
      </Link>

      <nav className="flex gap-6">
        <Link
          to="/about"
          className="text-base text-black hover:text-opacity-80"
        >
          About
        </Link>
        <Link
          to="/features"
          className="text-base text-black hover:text-opacity-80"
        >
          Features
        </Link>
        <Link
          to="/careers"
          className="text-base text-black hover:text-opacity-80"
        >
          Careers
        </Link>
        <Link to="/help" className="text-base text-black hover:text-opacity-80">
          Help
        </Link>
        <Link
          to="/privacy"
          className="text-base text-black hover:text-opacity-80"
        >
          Privacy Policy
        </Link>
      </nav>

      <div className="text-sm text-black">
        © 2025 FixItBro. All rights reserved
      </div>
    </footer>
  );
};
