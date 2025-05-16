
import React from "react";
import { Navbar } from "@/landing/Navbar";
import { Footer } from "@/landing/sections/Footer";

const Careers = () => {
  const openPositions = [
    {
      title: "Carpenters",
      description: "Good at fixing or building things? Offer your carpentry services to homeowners in need."
    },
    {
      title: "Plumber",
      description: "Help residents with common water and pipe issues—especially in local subdivisions."
    },
    {
      title: "Technician",
      description: "Got versatile skills? Offer general repair services and help with technical tasks like appliance setup or troubleshooting."
    },
    
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-grow px-5 py-16">
        <div className="container mx-auto max-w-5xl">
          <div className="mb-16 text-center">
            <h1 className="text-5xl font-bold mb-6">Join Our Community</h1>
            <p className="text-xl max-w-3xl mx-auto">
            At FixItBro, we’re creating a platform where skilled individuals can find steady opportunities and connect directly with people who need their services. Whether you're a handyman, plumber, or cleaner, FixItBro is here to help you grow.
            </p>
          </div>

          <div className="mb-16">
            <h2 className="text-3xl font-bold mb-8">Why Join FixItBro?</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-[#FBFFE4] p-6 rounded-lg">
                <h3 className="text-xl font-bold mb-3">Earn with Confidence</h3>
                <p>Set your own rates and get paid through secure, cashless transactions after completing each job.</p>
              </div>
              <div className="bg-[#FBFFE4] p-6 rounded-lg">
                <h3 className="text-xl font-bold mb-3">Flexible Work</h3>
                <p>Choose jobs that fit your schedule—accept requests when you're available, decline when you're not.</p>
              </div>
              <div className="bg-[#FBFFE4] p-6 rounded-lg">
                <h3 className="text-xl font-bold mb-3">Build Your Reputation</h3>
                <p>Get rated by clients and grow your credibility with each completed task. More satisfied customers mean more job opportunities.</p>
              </div>
              <div className="bg-[#FBFFE4] p-6 rounded-lg">
                <h3 className="text-xl font-bold mb-3">Free to Join</h3>
                <p>No fees to sign up. Just verify your identity and start accepting jobs in your area.</p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-3xl font-bold mb-8">Who We’re Loeeeoking For</h2>
            <div className="space-y-6">
              {openPositions.map((position, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <h3 className="text-xl font-bold mb-1">{position.title}</h3>
                  <div className="flex gap-4 text-sm text-gray-600 mb-3">                   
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
             <h2 className="text-2xl font-bold mb-4">How to Get Started</h2>
               <ol className="mb-6 max-w-xl mx-auto list-decimal list-inside text-left text-lg space-y-2">
                <li>Register on the FixItBro website</li>
                <li>Submit required documents (Valid ID, NBI clearance, and any certifications)</li>
                <li>Set up your profile</li>
               <li>Start accepting jobs once approved</li>
              </ol>
            </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Careers;
