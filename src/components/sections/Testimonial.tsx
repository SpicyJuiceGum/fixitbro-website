import React from "react";

export const Testimonial = () => {
  return (
    <section className="flex items-center gap-5 bg-white mt-[50px] p-10">
      <div className="flex items-center gap-5">
        <div className="flex-shrink-0">
          <svg
            width="280"
            height="56"
            viewBox="0 0 280 56"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="28" cy="28" r="28" fill="#E5E7EB" />
            <text x="72" y="24" fill="#111827" className="text-lg font-bold">
              Tyson Restituto
            </text>
            <text x="72" y="47" fill="#374151" className="text-sm">
              Customer
            </text>
          </svg>
        </div>
        <div className="flex items-start gap-2.5">
          <svg
            width="32"
            height="26"
            viewBox="0 0 32 26"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M31.8597 4.06074C27.0878 6.31671 24.7019 8.96745 24.7019 12.013C26.7358 12.2386 28.4177 13.0376 29.7475 14.41C31.0774 15.7824 31.7423 17.3709 31.7423 19.1757C31.7423 21.0933 31.097 22.71 29.8062 24.026C28.5155 25.342 26.8923 26 24.9366 26C22.7462 26 20.8492 25.1446 19.2456 23.4338C17.6419 21.7231 16.8401 19.6457 16.8401 17.2017C16.8401 9.86981 21.1034 4.13596 29.6302 0L31.8597 4.06074Z"
              fill="#495E57"
            />
          </svg>
          <blockquote className="text-lg text-gray-900 leading-7">
            We had an incredible experience working with FixItBro and were
            impressed they made such a big difference in only three weeks. Our
            team is so grateful for the wonderful improvements they made and
            their ability to get familiar with the product concept so quickly.
            It acted as a catalyst to take our design to the next level and get
            more eyes on our product.
          </blockquote>
        </div>
      </div>
    </section>
  );
};
