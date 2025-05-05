import React from "react";
import { Navbar } from "@/landing/Navbar";
import { Footer } from "@/landing/sections/Footer";

export const ReviewsSection = () => {
  return (
    <div className="w-full bg-white text-black">
      <Navbar />
      <main className="pt-12 pb-16">
        {/* Top Section: Real Stories from Real Customers */}
        <div className="w-full bg-[#FBFFE4] flex flex-col items-center py-16 px-4">
          <div className="max-w-4xl w-full flex flex-col items-start relative">
            {/* Quotation Mark */}
            <svg className="absolute -top-8 -left-8 opacity-20 hidden md:block" width="100" height="80" viewBox="0 0 142 116" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path fillRule="evenodd" clipRule="evenodd" d="M141.377 18.1171C120.202 28.1823 109.615 40.0086 109.615 53.5965C118.64 54.603 126.103 58.1677 132.005 64.2907C137.906 70.4136 140.857 77.501 140.857 85.5531C140.857 94.1085 137.993 101.322 132.265 107.193C126.537 113.064 119.334 116 110.656 116C100.936 116 92.5185 112.184 85.4023 104.551C78.286 96.9183 74.728 87.6501 74.728 76.7462C74.728 44.0345 93.6465 18.4527 131.484 0L141.377 18.1171ZM66.6493 18.1171C45.3006 28.1823 34.6264 40.0086 34.6264 53.5965C43.8254 54.603 51.3755 58.1677 57.2767 64.2907C63.178 70.4136 66.1286 77.501 66.1286 85.5531C66.1286 94.1085 63.2214 101.322 57.4069 107.193C51.5924 113.064 44.3461 116 35.6678 116C25.948 116 17.5736 112.184 10.5441 104.551C3.51467 96.9183 0 87.6501 0 76.7462C0 44.0345 18.8317 18.4527 56.4957 0L66.6493 18.1171Z" fill="#495E57"/>
            </svg>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2 z-10">Real Stories from Real Customers</h2>
            <p className="text-lg text-gray-700 mb-8 z-10">Get inspired by these stories.</p>
            {/* Company Testimonials */}
            <div className="flex flex-col md:flex-row gap-6 w-full z-10">
              {/* Review 1 */}
              <div className="flex-1 bg-white rounded-[24px] shadow p-6 flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <img src="https://randomuser.me/api/portraits/men/45.jpg" alt="Floyd Miles" className="w-8 h-8 rounded-full object-cover" />
                  <span className="font-semibold text-gray-800">Floyd Miles</span>
                </div>
                <p className="text-gray-700 text-base">FixItBro made it so easy to find a reliable plumber for my home. The booking process was smooth, and the service was top-notch. I highly recommend FixItBro to anyone needing quick home repairs!</p>
                <div>
                  <span className="font-bold text-gray-900">Floyd Miles</span>
                  <span className="block text-sm text-gray-500">Homeowner, Cagayan de Oro</span>
                </div>
              </div>
              {/* Review 2 */}
              <div className="flex-1 bg-white rounded-[24px] shadow p-6 flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <img src="https://randomuser.me/api/portraits/women/68.jpg" alt="Jane Cooper" className="w-8 h-8 rounded-full object-cover" />
                  <span className="font-semibold text-gray-800">Jane Cooper</span>
                </div>
                <p className="text-gray-700 text-base">I was impressed by how fast FixItBro connected me with a skilled electrician. The worker was professional and fixed my issues efficiently. Will definitely use FixItBro again!</p>
                <div>
                  <span className="font-bold text-gray-900">Jane Cooper</span>
                  <span className="block text-sm text-gray-500">Condo Owner, Cagayan de Oro</span>
                </div>
              </div>
              {/* Review 3 */}
              <div className="flex-1 bg-white rounded-[24px] shadow p-6 flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <img src="https://randomuser.me/api/portraits/men/33.jpg" alt="Kristin Watson" className="w-8 h-8 rounded-full object-cover" />
                  <span className="font-semibold text-gray-800">Kristin Watson</span>
                </div>
                <p className="text-gray-700 text-base">The FixItBro platform is so convenient! I booked a carpenter for some home improvements, and the results were fantastic. Great service and friendly staff.</p>
                <div>
                  <span className="font-bold text-gray-900">Kristin Watson</span>
                  <span className="block text-sm text-gray-500">Apartment Renter, Masterson Ave</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Reviews */}
        <div className="max-w-3xl mx-auto mt-16 flex flex-col gap-6 px-4">
          {/* Review 1 */}
          <div className="flex flex-col md:flex-row items-start gap-6">
            <img src="https://randomuser.me/api/portraits/women/44.jpg" alt="Elaine T." className="w-14 h-14 rounded-full object-cover border-2 border-yellow-400" />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-lg text-gray-900">Excellent Service!</span>
                <span className="text-yellow-400 text-xl">★ ★ ★ ★ ★</span>
              </div>
              <div className="text-gray-700 mb-2">Elaine T. <span className="text-gray-400 text-sm">Customer</span></div>
              <p className="text-gray-800 text-base">I needed a plumber for a leaky pipe, and FixItBro sent someone within the hour! The plumber was professional, friendly, and fixed my issue quickly. Highly recommended!</p>
            </div>
          </div>
          {/* Review 2 */}
          <div className="flex flex-col md:flex-row items-start gap-6">
            <img src="https://randomuser.me/api/portraits/men/32.jpg" alt="Joseph P." className="w-14 h-14 rounded-full object-cover border-2 border-yellow-400" />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-lg text-gray-900">Great Platform, Minor Delay</span>
                <span className="text-yellow-400 text-xl">★ ★ ★ ★ ☆</span>
              </div>
              <div className="text-gray-700 mb-2">Joseph P. <span className="text-gray-400 text-sm">Customer</span></div>
              <p className="text-gray-800 text-base">The website was easy to use, and I found a carpenter to install shelves in my home. The work was well done, but he arrived 15 minutes late. Overall, still a good experience!</p>
            </div>
          </div>
          {/* Review 3 */}
          <div className="flex flex-col md:flex-row items-start gap-6">
            <img src="https://randomuser.me/api/portraits/women/65.jpg" alt="Jessica M." className="w-14 h-14 rounded-full object-cover border-2 border-yellow-400" />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-lg text-gray-900">Highly Professional Workers</span>
                <span className="text-yellow-400 text-xl">★ ★ ★ ★ ★</span>
              </div>
              <div className="text-gray-700 mb-2">Jessica M. <span className="text-gray-400 text-sm">Customer</span></div>
              <p className="text-gray-800 text-base">I hired an electrician through FixItBro, and the experience was fantastic. The worker arrived on time, fixed my lighting issues, and even gave me maintenance tips. Will definitely use FixItBro again!</p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}; 