import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/server/firebase';
import { useToast } from '@/components/ui/use-toast';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Star } from 'lucide-react';
import LoadingPage from '@/components/ui/LoadingPage';
import { useAuth } from '@/context/AuthContext';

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
  workerPhoneNumber?: string;
}

export const ClientDashboard: React.FC = () => {  
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { user, userProfile, isLoading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState<ServiceRequest[]>([]);
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
  });
  const [updating, setUpdating] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [currentServiceId, setCurrentServiceId] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('payment_cancelled') === 'true') {
      toast({
        title: "Payment Cancelled",
        description: "Your payment was cancelled. You can try booking again.",
        variant: "destructive",
      });
      // Remove the query parameter from the URL
      navigate(location.pathname, { replace: true });
    }
  }, [location, navigate, toast]);

  useEffect(() => {
    if (userProfile) {
      setProfileForm({
        firstName: userProfile.firstName || '',
        lastName: userProfile.lastName || '',
        email: userProfile.email || '',
        phoneNumber: userProfile.phoneNumber || '',
      });
    }
  }, [userProfile]);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        if (!user) {
          navigate('/login');
          return;
        }
        const servicesQuery = query(
          collection(db, 'serviceRequests'),
          where('clientId', '==', user.uid)
        );
        const querySnapshot = await getDocs(servicesQuery);
        const servicesData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as ServiceRequest[];
        setServices(servicesData);
      } catch (error: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
        console.error('Error fetching services:', error);
        toast({
          title: 'Error',
          description: error.message || 'Failed to load services',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, [navigate, toast, user]);

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfileForm(prev => ({ ...prev, [name]: value }));
  };

  const handleCompleteClick = (serviceId: string) => {
    setCurrentServiceId(serviceId);
    setShowRatingModal(true);
  };

  const handleRatingSubmit = async () => {
    if (!currentServiceId || !user) return;
    
    setIsSubmitting(true);
    try {
      // Find the current service to get workerId
      const currentService = services.find(s => s.id === currentServiceId);
      if (!currentService) throw new Error('Service not found');
      
      // Update the service status to 'completed' and save the rating
      await updateDoc(doc(db, 'serviceRequests', currentServiceId), {
        status: 'completed',
        rating,
        review: review || null,
        completedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      
      // Get all ratings for this worker to calculate new average
      const ratingsQuery = query(
        collection(db, 'serviceRequests'),
        where('workerId', '==', currentService.workerId),
        where('status', '==', 'completed'),
        where('rating', '>', 0)
      );
      
      const ratingsSnapshot = await getDocs(ratingsQuery);
      let totalRating = 0;
      let ratingCount = 0;
      
      ratingsSnapshot.forEach(doc => {
        const data = doc.data();
        if (data.rating) {
          totalRating += data.rating;
          ratingCount++;
        }
      });
      
      // Calculate new average rating (including the new one we just added)
      const newAverageRating = totalRating / ratingCount;
      
      // Update the worker's average rating
      await updateDoc(doc(db, 'workers', currentService.workerId), {
        rating: Number(newAverageRating.toFixed(1)),
        updatedAt: new Date().toISOString()
      });
      
      // Update the local state
      setServices(services.map(service => 
        service.id === currentServiceId 
          ? { 
              ...service, 
              status: 'completed',
              rating,
              review: review || null,
              completedAt: new Date().toISOString()
            } 
          : service
      ));
      
      toast({
        title: 'Thank you!',
        description: 'Your rating has been submitted and the technician\'s profile has been updated.',
      });
      
      // Reset the form
      setShowRatingModal(false);
      setRating(0);
      setReview('');
      setCurrentServiceId(null);
    } catch (error: any) {
      console.error('Error submitting rating:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to submit rating',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    try {
      if (!user) throw new Error('User not authenticated');
      await updateDoc(doc(db, 'users', user.uid), {
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
        phoneNumber: profileForm.phoneNumber,
        updatedAt: new Date().toISOString(),
      });
      toast({
        title: 'Success',
        description: 'Profile updated successfully',
      });
    } catch (error: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
      toast({
        title: 'Error',
        description: error.message || 'Failed to update profile',
        variant: 'destructive',
      });
    } finally {
      setUpdating(false);
    }
  };

  if (loading || authLoading) {
    return <LoadingPage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f8f8]">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-xl mx-auto bg-white rounded-[2.5rem] shadow-2xl p-10 mb-12">
          <div className="flex flex-col items-center mb-6">
            <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center mb-2">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </div>
            <h2 className="text-2xl font-semibold mb-1">My Profile</h2>
          </div>
          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Given Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={profileForm.firstName}
                  onChange={handleProfileChange}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={profileForm.lastName}
                  onChange={handleProfileChange}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email Address</label>
              <input
                type="email"
                value={profileForm.email}
                className="w-full border rounded px-3 py-2 bg-gray-50"
                disabled
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Mobile/Phone Number</label>
              <input
                type="tel"
                name="phoneNumber"
                value={profileForm.phoneNumber}
                onChange={handleProfileChange}
                className="w-full border rounded px-3 py-2"
                placeholder="Optional"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-yellow-400 hover:bg-yellow-500 text-white rounded-full text-lg font-semibold transition disabled:opacity-60"
              disabled={updating}
            >
              {updating ? 'Updating...' : 'Update'}
            </button>
          </form>
          <div className="text-center mt-4">
            <button
              type="button"
              className="text-sm text-gray-700 underline hover:text-yellow-600"
              onClick={() => navigate('/change-password')}
            >
              Change Password
            </button>
          </div>
        </div>
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xl font-semibold mb-4">Recently Booked</h2>
          <div className="bg-white rounded-2xl shadow-xl overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-3 text-left font-semibold">Name</th>
                  <th className="px-4 py-3 text-left font-semibold">Job Position</th>
                  <th className="px-4 py-3 text-left font-semibold">Date & Time</th>
                  <th className="px-4 py-3 text-left font-semibold">Status</th>
                  <th className="px-4 py-3 text-left font-semibold">Worker's Phone Number</th>
                </tr>
              </thead>
              <tbody>
                {services.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-gray-500">No bookings found.</td>
                  </tr>
                ) : (
                  services.map((service) => (
                    <tr key={service.id} className="border-t">
                      <td className="px-4 py-3">{service.workerName}</td>
                      <td className="px-4 py-3">{service.serviceType}</td>
                      <td className="px-4 py-3">{`${new Date(service.scheduledDate).toLocaleDateString()} | ${service.scheduledTime}`}</td>
                      <td className="px-4 py-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          service.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                          service.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                          service.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {service.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3 flex items-center space-x-2">
                        <span>{service.workerPhoneNumber || '—'}</span>
                        {service.status !== 'completed' && service.status !== 'cancelled' && (
                          <button
                            onClick={() => handleCompleteClick(service.id)}
                            className="ml-2 px-2 py-1 bg-green-100 text-green-700 text-xs rounded hover:bg-green-200 transition-colors"
                            title="Mark service as completed"
                          >
                            Complete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
      <Footer />
      
      {/* Rating Modal */}
      <Dialog open={showRatingModal} onOpenChange={setShowRatingModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Rate Your Experience</DialogTitle>
            <DialogDescription>
              How would you rate the service you received?
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <div className="flex justify-center mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 focus:outline-none"
                >
                  <Star
                    className={`h-8 w-8 ${
                      star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>
            
            <div className="mt-4">
              <label htmlFor="review" className="block text-sm font-medium text-gray-700 mb-1">
                Add a review (optional)
              </label>
              <textarea
                id="review"
                rows={3}
                value={review}
                onChange={(e) => setReview(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-yellow-500 focus:border-yellow-500"
                placeholder="Share your experience..."
              />
            </div>
            
            <div className="mt-6 flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => {
                  setShowRatingModal(false);
                  setRating(0);
                  setReview('');
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRatingSubmit}
                disabled={isSubmitting || rating === 0}
                className={`px-4 py-2 text-sm font-medium text-white rounded-md ${
                  rating === 0 ? 'bg-yellow-300' : 'bg-yellow-500 hover:bg-yellow-600'
                }`}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Rating'}
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ClientDashboard;