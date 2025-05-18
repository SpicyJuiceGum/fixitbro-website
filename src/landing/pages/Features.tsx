import { Navbar } from "@/landing/Navbar";
import { Footer } from "@/landing/sections/Footer";
import { CheckCircle } from "lucide-react";

const Features = () => {
  const featuresList = [
    {
      title: "Effortless Booking",
      description: "Find and schedule services from independent workers through a user-friendly website—no calls or complex apps needed.",
      icon: <CheckCircle className="h-6 w-6 text-green-500" />
    },
    {
      title: "Verified Service Providers",
      description: "Every worker undergoes a strict verification process, including ID and background checks, to ensure your safety and peace of mind.",
      icon: <CheckCircle className="h-6 w-6 text-green-500" />
    },
    {
      title: "Transparent Listings",
      description: "Easily view worker profiles, service rates, and customer ratings before you make a choice—no hidden fees or surprise charges.",
      icon: <CheckCircle className="h-6 w-6 text-green-500" />
    },
    {
      title: "Customer Ratings & Reviews",
      description: "After each job, clients can leave feedback, helping others choose reliable workers and motivating quality service.",
      icon: <CheckCircle className="h-6 w-6 text-green-500" />
    },
    {
      title: "In-App Messaging",
      description: "Chat directly with your chosen worker to discuss job details, set expectations, and ensure everything is clear—right within the platform.",
      icon: <CheckCircle className="h-6 w-6 text-green-500" />
    },
    {
      title: "Scheduled Appointments",
      description: "Use the built-in calendar to select the date and time that best fits your availability. Workers also manage their availability through the system.",
      icon: <CheckCircle className="h-6 w-6 text-green-500" />
    },
    {
      title: "Secure Payments",
      description: "Pay safely using integrated e-payment options like GCash or PayMaya only after the job is completed to your satisfaction.",
      icon: <CheckCircle className="h-6 w-6 text-green-500" />
    },
    {
      title: "Service History",
      description: "Keep track of your past bookings, payments, and worker interactions all in one secure dashboard.",
      icon: <CheckCircle className="h-6 w-6 text-green-500" />
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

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
                href="/our-services" 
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
