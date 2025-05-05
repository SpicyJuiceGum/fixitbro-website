
import React from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CheckCircle } from "lucide-react";

const Features = () => {
  const featuresList = [
    {
      title: "Instant Booking",
      description: "Schedule appointments with just a few clicks, no phone calls required.",
      icon: <CheckCircle className="h-6 w-6 text-green-500" />
    },
    {
      title: "Verified Professionals",
      description: "All technicians are background-checked, certified, and highly rated.",
      icon: <CheckCircle className="h-6 w-6 text-green-500" />
    },
    {
      title: "Upfront Pricing",
      description: "See the cost before booking - no hidden fees or surprise charges.",
      icon: <CheckCircle className="h-6 w-6 text-green-500" />
    },
    {
      title: "Service Guarantee",
      description: "If you're not satisfied, we'll make it right or your money back.",
      icon: <CheckCircle className="h-6 w-6 text-green-500" />
    },
    {
      title: "Real-time Updates",
      description: "Track your technician's arrival time with our live GPS feature.",
      icon: <CheckCircle className="h-6 w-6 text-green-500" />
    },
    {
      title: "Emergency Service",
      description: "24/7 availability for urgent repairs when you need help immediately.",
      icon: <CheckCircle className="h-6 w-6 text-green-500" />
    },
    {
      title: "Secure Payments",
      description: "Pay securely online after the work is completed to your satisfaction.",
      icon: <CheckCircle className="h-6 w-6 text-green-500" />
    },
    {
      title: "Service History",
      description: "Access all your past appointments and receipts in one place.",
      icon: <CheckCircle className="h-6 w-6 text-green-500" />
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-grow px-5 py-16 bg-white">
        <div className="container mx-auto max-w-6xl">
          <h1 className="text-5xl font-bold mb-4 text-center">Our Features</h1>
          <p className="text-xl text-center mb-12 max-w-3xl mx-auto">
            We've designed FixItBro to make home repairs simple, transparent, and stress-free. Here's what makes us different.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {featuresList.map((feature, index) => (
              <div 
                key={index} 
                className="bg-[#FBFFE4] p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-gray-700">{feature.description}</p>
              </div>
            ))}
          </div>

          <div className="bg-[#FFD95F] rounded-2xl p-8 md:p-12">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="text-3xl font-bold mb-6">Ready to experience the difference?</h2>
              <p className="text-lg mb-8">
                Book your first appointment today and see why thousands of homeowners trust FixItBro with their home repairs.
              </p>
              <a 
                href="/book" 
                className="inline-block text-black text-lg bg-white px-8 py-4 rounded-[44px] font-medium hover:bg-gray-100 transition-colors"
              >
                Book Now
              </a>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Features;
