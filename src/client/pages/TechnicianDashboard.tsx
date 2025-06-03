import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/server/firebase';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import { useNavigate } from 'react-router-dom';
import { WorkerStatus } from '@/types/worker';

interface Technician {
  id: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
  address?: string;
  profilePicture?: string;
  rating?: number;
}

const defaultProfileImage = 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=774&q=80';

const TechnicianDashboard = () => {
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTechnicians = () => {
      try {
        setLoading(true);
        // Query only verified technicians
        const q = query(
          collection(db, 'workers'),
          where('status', '==', WorkerStatus.VERIFIED),
          where('jobTitle', 'in', ['Technician'])
        );
        
        // Set up real-time listener
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
          const techs: Technician[] = [];
          
          querySnapshot.forEach((doc) => {
            const data = doc.data();
            techs.push({
              id: doc.id,
              firstName: data.firstName || data.first_name || '',
              lastName: data.lastName || data.last_name || '',
              jobTitle: data.jobTitle || data.job_title || 'Technician',
              address: data.address || 'Location not specified',
              profilePicture: data.profilePicture || defaultProfileImage,
              rating: data.rating || 0
            });
          });
          
          setTechnicians(techs);
          setLoading(false);
        }, (error) => {
          console.error('Error in technicians listener:', error);
          setError('Failed to load technicians. Please try again later.');
          setLoading(false);
        });
        
        // Cleanup subscription on unmount
        return () => unsubscribe();
        
      } catch (err) {
        console.error('Error setting up technicians listener:', err);
        setError('Failed to load technicians. Please try again later.');
        setLoading(false);
      }
    };

    fetchTechnicians();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-lg">Loading technicians...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center text-red-500">
          <p className="text-xl font-medium">Error</p>
          <p className="mt-2">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (technicians.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl">No technicians available at the moment.</p>
          <p className="text-gray-600 mt-2">Please check back later.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen flex flex-col items-center py-12 px-4">
        <button
          onClick={() => navigate('/our-services')}
          className="mb-6 px-6 py-2 bg-gray-200 hover:bg-gray-300 rounded-full font-medium shadow"
        >
          ← Back to Our Services
        </button>
        <h1 className="text-4xl font-black mb-2 text-center">Schedule Your Technician Service</h1>
        <p className="mb-10 text-center max-w-xl text-gray-600">
          Book a technician for expert troubleshooting and repairs. From electrical fixes to appliance maintenance, our professionals are ready to assist.
        </p>
        <h2 className="text-2xl font-bold mb-6 bg-yellow-100 px-8 py-3 rounded-xl">Available Technicians</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 w-full max-w-6xl">
          {technicians.map((tech) => (
            <div
              key={tech.id}
              className="rounded-2xl shadow-xl overflow-hidden w-full max-w-xs mx-auto bg-white hover:shadow-2xl transition-shadow duration-300"
              onClick={() => navigate(`/service-schedule/${tech.id}`)}
            >
              <div className="h-48 overflow-hidden">
                <img 
                  src={tech.profilePicture} 
                  alt={`${tech.firstName} ${tech.lastName}`} 
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = defaultProfileImage;
                  }}
                />
              </div>
              <div className="p-4">
                <div className="flex items-center mb-2">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span 
                        key={star} 
                        className={`text-xl ${star <= Math.round(tech.rating || 0) ? 'text-yellow-400' : 'text-gray-300'}`}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                  {tech.rating !== undefined && tech.rating > 0 && (
                    <span className="ml-1 text-sm font-medium text-gray-800">
                      {tech.rating.toFixed(1)}
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-bold">{tech.firstName} {tech.lastName}</h3>
                <p className="text-gray-600">{tech.jobTitle}</p>
                {tech.address && (
                  <p className="mt-2 text-sm text-gray-500 flex items-start">
                    <svg className="w-4 h-4 mr-1 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="truncate">{tech.address}</span>
                  </p>
                )}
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