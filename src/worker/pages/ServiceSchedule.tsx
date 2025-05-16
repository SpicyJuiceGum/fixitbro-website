import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db, auth } from '@/server/firebase';
import { useToast } from '@/components/ui/use-toast';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import LoadingPage from '@/components/ui/LoadingPage';

interface ServiceRequest {
  id: string;
  clientId: string;
  workerId: string;
  serviceType: string;
  description: string;
  status: string;
  scheduledDate: string;
  scheduledTime: string;
  address: string;
  clientName: string;
  workerName: string;
}

export const ServiceSchedule: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState<ServiceRequest[]>([]);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const user = auth.currentUser;
        if (!user) {
          navigate('/worker/login');
          return;
        }

        const servicesQuery = query(
          collection(db, 'serviceRequests'),
          where('workerId', '==', user.uid)
        );

        const querySnapshot = await getDocs(servicesQuery);
        const servicesData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as ServiceRequest[];

        setServices(servicesData);
      } catch (error: any) {
        console.error('Error fetching services:', error);
        toast({
          title: "Error",
          description: error.message || "Failed to load services",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, [navigate, toast]);

  const handleStatusUpdate = async (serviceId: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'serviceRequests', serviceId), {
        status: newStatus,
        updatedAt: new Date().toISOString()
      });

      setServices(prev => prev.map(service => 
        service.id === serviceId 
          ? { ...service, status: newStatus }
          : service
      ));

      toast({
        title: "Success",
        description: "Service status updated successfully",
      });
    } catch (error: any) {
      console.error('Error updating service status:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update service status",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return <LoadingPage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f8f8]">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-semibold mb-8">Service Schedule</h1>
          
          <div className="space-y-4">
            {services.length === 0 ? (
              <div className="text-center py-8 bg-white rounded-[2.5rem] shadow-2xl">
                <p className="text-gray-600">No services scheduled yet.</p>
              </div>
            ) : (
              services.map(service => (
                <div
                  key={service.id}
                  className="bg-white rounded-[2.5rem] shadow-2xl p-6"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-xl font-semibold">{service.serviceType}</h2>
                      <p className="text-gray-600">Client: {service.clientName}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      service.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                      service.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
                      service.status === 'completed' ? 'bg-green-100 text-green-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {service.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Date</p>
                      <p className="font-medium">{new Date(service.scheduledDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Time</p>
                      <p className="font-medium">{service.scheduledTime}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Address</p>
                      <p className="font-medium">{service.address}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Description</p>
                      <p className="font-medium">{service.description}</p>
                    </div>
                  </div>

                  {service.status === 'scheduled' && (
                    <div className="flex justify-end space-x-4">
                      <button
                        onClick={() => handleStatusUpdate(service.id, 'in_progress')}
                        className="px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-white rounded-lg shadow transition"
                      >
                        Start Service
                      </button>
                    </div>
                  )}

                  {service.status === 'in_progress' && (
                    <div className="flex justify-end space-x-4">
                      <button
                        onClick={() => handleStatusUpdate(service.id, 'completed')}
                        className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg shadow transition"
                      >
                        Complete Service
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}; 