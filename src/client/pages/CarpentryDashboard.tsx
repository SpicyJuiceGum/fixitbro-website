import React from 'react';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import { useNavigate } from 'react-router-dom';

const carpenters = [
  { id: 'worker1', name: 'Elder S. Rodriguez', location: 'Lumbia, Cagayan de Oro', img: 'https://images.pexels.com/photos/824300/pexels-photo-824300.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1' },
  { id: 'worker2', name: 'Eric D. Jones', location: 'Carmen, Cagayan de Oro', img: 'https://images.pexels.com/photos/9242209/pexels-photo-9242209.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1' },
  { id: 'worker3', name: 'Terry R. O Gara', location: 'Lapasan,Cagayan de Oro', img: 'https://images.pexels.com/photos/5974405/pexels-photo-5974405.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1' },
];

const CarpentryDashboard = () => {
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
        <h1 className="text-4xl font-black mb-2 text-center">Schedule Your Carpentry Service</h1>
        <p className="mb-10 text-center max-w-xl text-gray-600">Book a carpenter for woodwork, repairs, and installations. Our skilled carpenters are ready to help with your home improvement needs.</p>
        <h2 className="text-2xl font-bold mb-6 bg-yellow-100 px-8 py-3 rounded-xl">Select a Worker</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {carpenters.map((carp, idx) => (
            <div
              key={carp.id || idx}
              className="rounded-2xl shadow-xl overflow-hidden w-72 h-72 relative group cursor-pointer"
              onClick={() => navigate(`/service-schedule/${carp.id}`)}
            >
              <img src={carp.img} alt={carp.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-60 p-4 text-white">
                <div className="font-bold text-lg">{carp.name}</div>
                <div className="text-sm">{carp.location}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default CarpentryDashboard; 