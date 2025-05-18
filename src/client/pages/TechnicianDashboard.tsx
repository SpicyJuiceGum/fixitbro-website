import React from 'react';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import { useNavigate } from 'react-router-dom';

const technicians = [
  { id: 'worker4', name: 'Anthony V. Delgado', location: 'Masterson Ave, Cagayan de Oro', img: 'https://images.pexels.com/photos/6263144/pexels-photo-6263144.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1' },
  { id: 'worker5', name: 'Juan L. Solomon', location: 'Capistrano, Cagayan de Oro', img: 'https://images.pexels.com/photos/4340696/pexels-photo-4340696.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1' },
  { id: 'worker6', name: 'Ronald R. Herrera', location: 'Lapasan, Cagayan de Oro', img: 'https://images.pexels.com/photos/6474343/pexels-photo-6474343.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1' },
];

const TechnicianDashboard = () => {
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
        <h1 className="text-4xl font-black mb-2 text-center">Schedule Your Technician Service</h1>
        <p className="mb-10 text-center max-w-xl text-gray-600">Book a technician for expert troubleshooting and repairs. From electrical fixes to appliance intensive, our professionals are ready to assist.</p>
        <h2 className="text-2xl font-bold mb-6 bg-yellow-100 px-8 py-3 rounded-xl">Select a Worker</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {technicians.map((tech, idx) => (
            <div
              key={tech.id || idx}
              className="rounded-2xl shadow-xl overflow-hidden w-72 h-72 relative group cursor-pointer"
              onClick={() => navigate(`/service-schedule/${tech.id || idx}`)}
            >
              <img src={tech.img} alt={tech.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-60 p-4 text-white">
                <div className="font-bold text-lg">{tech.name}</div>
                <div className="text-sm">{tech.location}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default TechnicianDashboard; 