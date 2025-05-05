import React from "react";

export const Testimonial = () => {
  return (
    <section className="w-full bg-[#FBFFE4] py-16">
      <div className="max-w-3xl mx-auto px-1">
        <div className="rounded-[24px] p-9">
          <div className="flex items-center gap-5">
            <div className="flex flex-col items-start mr-8 min-w-[100px]">
              <img
                src="https://randomuser.me/api/portraits/men/32.jpg"
                alt="Tyson Restituto"
                className="w-14 h-14 rounded-full mb-2"
              />
              <div className="font-bold text-base text-gray-900 mb-1">Tyson Restituto</div>
              <div className="text-sm text-gray-500">Customer</div>
            </div>
            <div className="flex items-start gap-10 w-full max-w-3xl">
              <svg
                width="22"
                height="36"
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
              <blockquote className="text-lg text-gray-900 leading-7 flex-1">
                We had an incredible experience working with FixItBro and were
                impressed they made such a big difference in only three weeks. Our
                team is so grateful for the wonderful improvements they made and
                their ability to get familiar with the product concept so quickly.
                It acted as a catalyst to take our design to the next level and get
                more eyes on our product.
              </blockquote>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
