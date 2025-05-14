import React from "react";
import { Navbar } from "@/landing/Navbar";
import { Footer } from "@/landing/sections/Footer";
import { Link } from "react-router-dom";

const About = () => {
  return (
    <div className="w-full bg-white text-black">
      <Navbar />
      <main className="px-4 md:px-16 lg:px-32 py-16 space-y-32 pt-120">
        {/* Revenue Section */}
        <section className="max-w-3xl mx-auto">
          <div className="bg-amber-300 rounded-[24px] p-10 text-center space-y-6 shadow-2xl">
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
        </section>

        {/* Our Mission */}
        <section className="max-w-5xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8 bg-white p-10">
            <div className="lg:w-1/3">
              <h2 className="text-4xl font-black text-black">
                Our Mission
              </h2>
            </div>
            <div className="lg:w-2/3">
              <p className="text-xl text-gray-700 font-light text-justify">
                We aim to bridge the gap between skilled blue collar workers and homeowners
                in need of reliable repairs. By providing an easy-to-use platform, we
                connect users with trusted carpenters, technicians, and plumbers
                ensuring quality service at fair pricing.
              </p>
            </div>
          </div>
        </section>

        {/* Our Vision */}
        <section className="max-w-5xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-16 bg-white p-10">
            <div className="lg:w-2/3">
              <p className="text-xl text-gray-700 font-light text-justify">
                To become the leading platform for home repair services in Cagayan De Oro City, 
                empowering skilled blue collar workers and making quality home maintenance accessible 
                to every subdivision households. We envision a future where finding reliable repair services 
                is as simple as a few clicks, creating a community of trusted service providers 
                and satisfied homeowners.
              </p>
            </div>
            <div className="lg:w-1/3">
              <h2 className="text-4xl font-black text-black">
                Our Vision
              </h2>
            </div>
          </div>
        </section>

        {/* Meet Our Team */}
        <section className="max-w-6xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-black text-black text-center mb-12">Meet Our Team</h2>
          <div className="flex flex-col lg:flex-row items-start gap-12">
            <div className="lg:w-1/2">
              <img
                src="/fixitbro_team.jpg"
                alt="FixItBro Team"
                className="w-full h-[400px] rounded-[24px] shadow-lg object-cover"
              />
            </div>
            <div className="lg:w-1/2">
              <div className="grid grid-cols-1 gap-8">
                <div className="space-y-2 p-4 bg-gray-50 rounded-xl shadow">
                  <p className="text-lg font-bold text-black">Name: Juan Dela Cruz</p>
                  <p className="text-base text-gray-700">Position: Lead Frontend Developer</p>
                  <p className="text-base text-gray-700">Short Bio: Juan specializes in building responsive and accessible web interfaces. He loves clean code, Tailwind CSS, and mentoring junior devs.</p>
                  <p className="text-base text-gray-700">Email: juan@fixitbro.com</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default About;
