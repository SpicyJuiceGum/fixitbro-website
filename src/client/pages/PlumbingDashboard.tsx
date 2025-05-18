import React from 'react';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import { useNavigate } from 'react-router-dom';

const plumbers = [
  { id: 'worker7', name: 'Perry Ward', location: 'Balulang, Cagayan de Oro', img: 'https://images.pexels.com/photos/4487595/pexels-photo-4487595.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1' },
  { id: 'worker8', name: 'Grant Williams', location: 'Carmen, Cagayan de Oro', img: 'https://images.pexels.com/photos/4484071/pexels-photo-4484071.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1' },
  { id: 'worker9', name: 'John Kerr', location: 'Lapasan, Cagayan de Oro', img: 'https://images.pexels.com/photos/1139743/pexels-photo-1139743.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1' },
];

const PlumbingDashboard = () => {
  const navigate = useNavigate();
  return (
    <>
      <Navbar />
      <div className="min-h-screen flex flex-col items-center py-12">
        <button
          onClick={() => navigate('/our-services')}
          className="mb-6 px-6 py-2 bg-gray-200 hover:bg-gray-300 rounded-full font-medium shadow"
        >
          ← Back to Our Services
        </button>
        <h1 className="text-4xl font-black mb-2 text-center">Schedule Your Plumbing Service</h1>
        <p className="mb-10 text-center max-w-xl text-gray-600">Book a plumber for expert pipe repairs, leak fixes, and installations. Our professionals are ready to assist with your plumbing needs.</p>
        <h2 className="text-2xl font-bold mb-6 bg-yellow-100 px-8 py-3 rounded-xl">Select a Worker</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {plumbers.map((plumber, idx) => (
            <div
              key={plumber.id || idx}
              className="rounded-2xl shadow-xl overflow-hidden w-72 h-72 relative group cursor-pointer"
              onClick={() => navigate(`/service-schedule/${plumber.id || idx}`)}
            >
              <img src={plumber.img} alt={plumber.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-60 p-4 text-white">
                <div className="font-bold text-lg">{plumber.name}</div>
                <div className="text-sm">{plumber.location}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default PlumbingDashboard; 