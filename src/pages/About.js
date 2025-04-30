
import React from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

const About = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-grow px-5 py-16 bg-[#FBFFE4]">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl font-bold mb-8">About FixItBro</h1>
          
          <div className="mb-10">
            <h2 className="text-3xl font-bold mb-4">Our Story</h2>
            <p className="mb-4 text-lg">
              Founded in 2023, FixItBro started with a simple mission: to make home repairs accessible, reliable, and hassle-free for everyone. What began as a small team of passionate repairmen has grown into a nationwide network of certified professionals.
            </p>
            <p className="text-lg">
              We understand the stress that comes with home maintenance issues. That's why we've created a platform that connects you with trusted professionals who can solve your problems quickly and efficiently.
            </p>
          </div>

          <div className="mb-10">
            <h2 className="text-3xl font-bold mb-4">Our Mission</h2>
            <p className="text-lg">
              Our mission is to revolutionize the home repair industry by providing transparent, reliable, and high-quality services. We believe everyone deserves access to skilled professionals who can maintain the comfort and safety of their homes.
            </p>
          </div>

          <div className="mb-10">
            <h2 className="text-3xl font-bold mb-4">Our Values</h2>
            <ul className="list-disc list-inside text-lg space-y-2">
              <li>Reliability - We show up when we say we will</li>
              <li>Transparency - No hidden fees or surprise costs</li>
              <li>Quality - We stand behind our work with guarantees</li>
              <li>Customer-First - Your satisfaction is our top priority</li>
              <li>Accessibility - Professional repairs should be available to everyone</li>
            </ul>
          </div>

          <div>
            <h2 className="text-3xl font-bold mb-4">Our Team</h2>
            <p className="text-lg mb-6">
              Our team consists of certified professionals with years of experience in their respective fields. Each technician undergoes rigorous training and background checks to ensure you receive the highest quality service.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-bold mb-2">John Doe</h3>
                <p className="text-gray-600 mb-2">Founder & CEO</p>
                <p>15+ years of experience in home repairs and customer service excellence.</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-bold mb-2">Jane Smith</h3>
                <p className="text-gray-600 mb-2">Head of Operations</p>
                <p>Former construction manager with expertise in efficient service delivery.</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-bold mb-2">Mike Johnson</h3>
                <p className="text-gray-600 mb-2">Lead Technician</p>
                <p>Master electrician with certifications in multiple repair specialties.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default About;
