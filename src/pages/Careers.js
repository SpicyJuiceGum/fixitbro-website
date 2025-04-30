
import React from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

const Careers = () => {
  const openPositions = [
    {
      title: "Senior Plumber",
      location: "New York, NY",
      type: "Full-time",
      description: "We're looking for experienced plumbers to join our growing team in New York City. Must have at least 5 years of experience and relevant certifications."
    },
    {
      title: "Electrician",
      location: "Los Angeles, CA",
      type: "Full-time",
      description: "Seeking certified electricians to provide high-quality services to our customers in the Los Angeles area. Experience with residential electrical systems required."
    },
    {
      title: "HVAC Technician",
      location: "Chicago, IL",
      type: "Full-time",
      description: "Join our team of HVAC specialists providing installation, maintenance, and repair services in Chicago. Must have proper certification and 3+ years of experience."
    },
    {
      title: "Customer Service Representative",
      location: "Remote",
      type: "Full-time",
      description: "Help our customers schedule appointments, answer questions, and ensure a seamless experience. Strong communication skills and problem-solving abilities required."
    },
    {
      title: "Marketing Specialist",
      location: "Miami, FL",
      type: "Full-time",
      description: "Develop and implement marketing strategies to grow our customer base in the Miami area. Experience with digital marketing and local SEO preferred."
    },
    {
      title: "Mobile App Developer",
      location: "Remote",
      type: "Full-time",
      description: "Help build and improve our mobile application for iOS and Android. Experience with React Native and API integration required."
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-grow px-5 py-16">
        <div className="container mx-auto max-w-5xl">
          <div className="mb-16 text-center">
            <h1 className="text-5xl font-bold mb-6">Join Our Team</h1>
            <p className="text-xl max-w-3xl mx-auto">
              At FixItBro, we're building a team of passionate professionals dedicated to transforming the home repair industry. Check out our open positions below.
            </p>
          </div>

          <div className="mb-16">
            <h2 className="text-3xl font-bold mb-8">Why Work With Us</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-[#FBFFE4] p-6 rounded-lg">
                <h3 className="text-xl font-bold mb-3">Competitive Pay</h3>
                <p>We offer above-industry compensation plus bonuses based on customer satisfaction.</p>
              </div>
              <div className="bg-[#FBFFE4] p-6 rounded-lg">
                <h3 className="text-xl font-bold mb-3">Flexible Schedule</h3>
                <p>Choose shifts that work for your lifestyle, with options for full-time or part-time hours.</p>
              </div>
              <div className="bg-[#FBFFE4] p-6 rounded-lg">
                <h3 className="text-xl font-bold mb-3">Growth Opportunities</h3>
                <p>Build a long-term career with clear paths for advancement and professional development.</p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-3xl font-bold mb-8">Open Positions</h2>
            <div className="space-y-6">
              {openPositions.map((position, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <h3 className="text-xl font-bold mb-1">{position.title}</h3>
                  <div className="flex gap-4 text-sm text-gray-600 mb-3">
                    <span>{position.location}</span>
                    <span>{position.type}</span>
                  </div>
                  <p className="mb-4">{position.description}</p>
                  <button className="text-black bg-[#FFD95F] px-5 py-2 rounded-lg hover:bg-opacity-90 transition-colors">
                    Apply Now
                  </button>
                </div>
              ))}
            </div>
          </div>
          
          <div className="mt-16 text-center">
            <h2 className="text-2xl font-bold mb-4">Don't see a position that fits?</h2>
            <p className="mb-6">We're always looking for talented individuals to join our team.</p>
            <a href="mailto:careers@fixitbro.com" className="text-black bg-[#EEEAEA] px-6 py-3 rounded-lg hover:bg-opacity-90 transition-colors">
              Send us your resume
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Careers;
