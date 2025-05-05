
import React from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown } from "lucide-react";

const Help = () => {
  const faqs = [
    {
      question: "How do I book a service?",
      answer: "Booking a service is easy! Simply click on the 'Book an appointment' button on our homepage, select the service you need, choose a date and time that works for you, and provide your address and contact information. You'll receive a confirmation email once your appointment is scheduled."
    },
    {
      question: "What services do you offer?",
      answer: "We offer a wide range of home repair services including plumbing, electrical work, carpentry, HVAC maintenance and repair, appliance installation, and general handyman services. If you don't see the service you need, please contact us and we'll let you know if we can help."
    },
    {
      question: "How much do your services cost?",
      answer: "Our service costs vary depending on the type of repair and the scope of work needed. We provide upfront pricing before any work begins, so you'll never be surprised by the final bill. For most common repairs, we can give you an estimate over the phone or through our website."
    },
    {
      question: "Are your technicians certified?",
      answer: "Yes, all of our technicians are fully certified, background-checked, and insured. We only work with professionals who meet our high standards for skill, experience, and customer service."
    },
    {
      question: "What areas do you service?",
      answer: "We currently serve major metropolitan areas and their surrounding suburbs across 25 states. Enter your zip code on our website to see if we service your area."
    },
    {
      question: "Do you offer emergency services?",
      answer: "Yes, we offer emergency services 24/7 for issues that require immediate attention, such as major water leaks, electrical hazards, or heating/cooling failures. Emergency services may have additional fees."
    },
    {
      question: "What is your cancellation policy?",
      answer: "You can cancel or reschedule your appointment up to 24 hours before the scheduled time without any penalty. Cancellations made less than 24 hours in advance may incur a small fee."
    },
    {
      question: "Do you offer warranties on your work?",
      answer: "Yes, we stand behind our work with a 90-day warranty on all repairs. If you experience any issues related to our service within that time, we'll fix it at no additional cost."
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-grow px-5 py-16 bg-[#FBFFE4]">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl font-bold mb-8 text-center">Help Center</h1>
          
          <div className="bg-white p-8 rounded-xl shadow-sm mb-16">
            <h2 className="text-2xl font-bold mb-6">Have a question? We're here to help!</h2>
            <div className="flex mb-6">
              <input 
                type="text" 
                placeholder="Search our help center..." 
                className="flex-grow px-4 py-3 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-[#FFD95F]"
              />
              <button className="bg-[#FFD95F] px-6 py-3 rounded-r-lg hover:bg-opacity-90 transition-colors">
                Search
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
              <a href="#faqs" className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                FAQs
              </a>
              <a href="#contact" className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                Contact Us
              </a>
              <a href="#support" className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                Customer Support
              </a>
            </div>
          </div>

          <div id="faqs" className="mb-16">
            <h2 className="text-3xl font-bold mb-8">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <Collapsible key={index} className="border border-gray-200 rounded-lg bg-white">
                  <CollapsibleTrigger className="flex justify-between items-center w-full p-6 text-left">
                    <h3 className="text-xl font-medium">{faq.question}</h3>
                    <ChevronDown className="h-5 w-5" />
                  </CollapsibleTrigger>
                  <CollapsibleContent className="p-6 pt-0 border-t border-gray-100">
                    <p>{faq.answer}</p>
                  </CollapsibleContent>
                </Collapsible>
              ))}
            </div>
          </div>

          <div id="contact" className="mb-16">
            <h2 className="text-3xl font-bold mb-8">Contact Us</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-bold mb-4">Customer Support</h3>
                <p className="mb-4">Our team is available 7 days a week.</p>
                <p className="mb-2"><strong>Phone:</strong> (800) 123-4567</p>
                <p className="mb-2"><strong>Email:</strong> support@fixitbro.com</p>
                <p><strong>Hours:</strong> 8am - 8pm local time</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-bold mb-4">For Professionals</h3>
                <p className="mb-4">Interested in joining our network?</p>
                <p className="mb-2"><strong>Phone:</strong> (800) 987-6543</p>
                <p className="mb-2"><strong>Email:</strong> pros@fixitbro.com</p>
                <a href="/careers" className="text-black bg-[#FFD95F] px-4 py-2 rounded-lg inline-block mt-4 hover:bg-opacity-90 transition-colors">
                  Join Our Team
                </a>
              </div>
            </div>
          </div>

          <div id="support" className="text-center">
            <h2 className="text-3xl font-bold mb-6">Need More Help?</h2>
            <p className="mb-8 text-lg">
              Our customer support team is ready to assist you with any questions or concerns.
            </p>
            <a 
              href="/contact" 
              className="inline-block text-black text-lg bg-[#FFD95F] px-8 py-4 rounded-[44px] font-medium hover:bg-opacity-90 transition-colors"
            >
              Contact Support
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Help;
