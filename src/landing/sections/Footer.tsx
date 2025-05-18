import React from "react";
import { Link } from "react-router-dom";

export const Footer = () => {
  return (
    <footer className="flex flex-col bg-[#FBFFE4] px-12 py-10 max-md:px-6 max-md:py-6">
      <div className="flex flex-col md:flex-row justify-between items-center mb-4">
        <div className="flex flex-col">
          <Link to="/">
            <img src="https://cdn.builder.io/api/v1/image/assets/TEMP/e2182b28976586a6e7ea978b4f05e3e9ebc5dbe1?placeholderIfAbsent=true" className="w-[116px] h-[57px] mb-2" alt="FixItBro Logo" />
          </Link>

          <nav className="flex gap-6 mb-0">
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
        </div>

        <div className="flex flex-col items-end mt-0 md:mt-0">
          <div className="text-base text-black mb-1">
            Claro M. Recto Avenue, Lapasan
          </div>
          <div className="text-base text-black mb-1">
            9000 Cagayan de Oro City, Philippines
          </div>
          <div className="text-base text-black mb-1">
            +63 912 432 2134
          </div>
          <div className="text-base text-black">
            project@fixitbro.com
          </div>
        </div>
      </div>

      <div className="border-t border-black border-opacity-10 my-2 w-full" />

      <div className="text-sm text-black mt-2">
        © 2025 FixItBro. All rights reserved
      </div>
    </footer>
  );
};
