import React from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Link } from "react-router-dom";

const About = () => {
  return (
    <div className="w-full bg-white text-black">
      <Header />
      <main className="bg-white px-4 md:px-16 lg:px-32 py-16 space-y-32">
         {/* Meet Our Team */}
         <section className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-24">
          <div className="flex-1 text-center space-y-6">
            <h2 className="text-4xl md:text-5xl font-black text-black text-center">Meet Our Team</h2>
            <p className="max-w-2xl text-2xl text-gray-700 font-light mx-auto text-center">
              FixItBro was founded by a group of Computer Engineering students from the University of Science and Technology of Southern Philippines. As part of our academic journey, we were challenged to identify real-world problems and create a digital solution that benefits both users and service providers.
            </p>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center w-full">
            <img
              src="/fixitbro_team.jpg"
              alt="FixItBro Team"
              className="w-full max-w-4xl h-[500px] rounded-[3rem] shadow-lg object-cover"
            />
            {/* Icons Section */}
            <div className="flex justify-center items-center gap-16 mt-8">
              <img
                src="/ustp_logo.png"
                alt="Service Icon 1"
                className="w-20 h-24"
              />
              <img
                src="/cea_logo.png"
                alt="Service Icon 2"
                className="w-20 h-25"
              />
            </div>
          </div>
        </section>

        {/* Revenue and Mission Side by Side */}
        <section className="flex flex-col lg:flex-row gap-8 items-stretch">
          {/* Revenue & Service Fees */}
          <div className="flex-1 bg-amber-300 rounded-[3rem] p-10 text-center space-y-6 shadow-md">
            <h3 className="text-6xl font-bold text-black">5%</h3>
            <p className="text-lg font-light text-black">
              Revenue & Service Fees
            </p>
            <p className="text-lg font-normal text-black">
              To keep the platform running and improve our services, FixItBro takes
              a small percentage from each transaction. This helps us maintain our
              system, provide support, and expand our reach.
            </p>
          </div>

          {/* Our Mission */}
          <div className="flex-1 flex flex-col items-center justify-center space-y-8 bg-white rounded-[3rem] p-10 shadow-md">
            <h2 className="text-4xl font-black text-black text-center">
              Our Mission
            </h2>
            <p className="text-xl text-gray-700 font-light text-center">
              We aim to bridge the gap between skilled professionals and homeowners
              in need of reliable repairs. By providing an easy-to-use platform, we
              connect users with trusted carpenters, technicians, and plumbers
              ensuring quality service at fair pricing.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default About;
