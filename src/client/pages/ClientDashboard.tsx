import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { collection, query, where, getDocs, doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '@/server/firebase';
import { useToast } from '@/components/ui/use-toast';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Star, LayoutDashboard, User } from 'lucide-react';
import LoadingPage from '@/components/ui/LoadingPage';
import { useAuth } from '@/context/AuthContext';
import { format } from 'date-fns';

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
  rating?: number;
  review?: string | null;
  completedAt?: string;
}

export const ClientDashboard: React.FC = () => {  
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const { userProfile, isLoading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState<ServiceRequest[]>(() => {
    // Initialize with loading state
    return Array(3).fill(null).map((_, index) => ({
      id: `loading-${index}`,
      clientId: '',
      workerId: '',
      serviceType: 'Loading...',
      description: 'Loading service details...',
      status: 'loading',
      scheduledDate: '',
      scheduledTime: '',
      address: 'Loading address...',
      clientName: 'Loading...',
      workerName: 'Loading...',
      isSkeleton: true
    } as unknown as ServiceRequest));
  });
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
  const [financialSummary, setFinancialSummary] = useState({
    totalSpent: 0,
    pendingPayments: 0,
    completedPayments: 0,
    recentTransactions: [] as Array<{
      id: string;
      amount: number;
      date: string;
      status: string;
      serviceType: string;
    }>,
  });
  const [activeSection, setActiveSection] = useState<'dashboard' | 'account'>('dashboard');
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
        
        setLoading(true);
        const servicesQuery = query(
          collection(db, 'serviceRequests'),
          where('clientId', '==', user.uid)
        );
        
        const querySnapshot = await getDocs(servicesQuery);
        
        if (querySnapshot.empty) {
          setServices([]);
          return;
        }
        
        // Process services data with proper typing
        const servicesData = await Promise.all(
          querySnapshot.docs.map(async (serviceDoc) => {
            const data = serviceDoc.data();
            let workerName = 'Unknown Worker';
            let workerPhoneNumber = '';
            
            // Fetch worker details if workerId exists
            if (data.workerId) {
              try {
                const workerDoc = await getDoc(doc(db, 'users', data.workerId));
                if (workerDoc.exists()) {
                  const workerData = workerDoc.data();
                  workerName = `${workerData.firstName || ''} ${workerData.lastName || ''}`.trim() || 'Unknown Worker';
                  workerPhoneNumber = workerData.phoneNumber || '';
                }
              } catch (error) {
                console.error('Error fetching worker details:', error);
              }
            }
            
            return {
              id: serviceDoc.id,
              clientId: data.clientId || '',
              workerId: data.workerId || '',
              serviceType: data.serviceType || 'Unknown Service',
              description: data.description || 'No description provided',
              status: data.status || 'pending',
              scheduledDate: data.scheduledDate || '',
              scheduledTime: data.scheduledTime || '',
              address: data.address || 'Address not specified',
              clientName: data.clientName || 'Unknown Client',
              workerName,
              workerPhoneNumber,
              rating: data.rating || 0,
              review: data.review || null,
              completedAt: data.completedAt || null
            } as ServiceRequest;
          })
        );
        
        // Sort by scheduled date (newest first)
        servicesData.sort((a, b) => 
          new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime()
        );
        
        setServices(servicesData);
      } catch (error: any) {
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

  useEffect(() => {
    const fetchFinancialData = async () => {
      if (!user) return;
      
      try {
        const paymentsRef = collection(db, 'payments');
        const paymentsQuery = query(paymentsRef, where('userId', '==', user.uid));
        const paymentsSnapshot = await getDocs(paymentsQuery);
        
        let totalSpent = 0;
        let pendingPayments = 0;
        let completedPayments = 0;
        const recentTransactions: Array<{
          id: string;
          amount: number;
          date: string;
          status: string;
          serviceType: string;
        }> = [];

        paymentsSnapshot.forEach((doc) => {
          const payment = doc.data();
          if (payment.status === 'paid') {
            totalSpent += payment.amount;
            completedPayments += 1;
          } else if (payment.status === 'pending') {
            pendingPayments += 1;
          }

          recentTransactions.push({
            id: doc.id,
            amount: payment.amount,
            date: payment.createdAt,
            status: payment.status,
            serviceType: payment.serviceType,
          });
        });

        // Sort transactions by date and take the 6 most recent
        recentTransactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        
        setFinancialSummary({
          totalSpent,
          pendingPayments,
          completedPayments,
          recentTransactions: recentTransactions.slice(0, 6),
        });
      } catch (error) {
        console.error('Error fetching financial data:', error);
      }
    };

    fetchFinancialData();
  }, [user]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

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
      const serviceRef = doc(db, 'serviceRequests', currentServiceId);
      const serviceDoc = await getDoc(serviceRef);
      
      if (!serviceDoc.exists()) {
        throw new Error('Service request not found');
      }
      
      const serviceData = serviceDoc.data() as ServiceRequest;
      
      // Update the service request with rating and review
      await updateDoc(serviceRef, {
        rating,
        status: 'completed',
        review: review || null,
        completedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      
      // Get all ratings for this worker to calculate new average
      const ratingsQuery = query(
        collection(db, 'serviceRequests'),
        where('workerId', '==', serviceData.workerId),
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
      await updateDoc(doc(db, 'workers', serviceData.workerId), {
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
      <div className="flex-grow flex">
        {/* Sidebar */}
        <div className="fixed md:relative z-30 w-72">
          <div className="h-full bg-white shadow-xl p-4">
            {/* Sidebar Header */}
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-bold">Menu</h2>
            </div>

            {/* Navigation Items */}
            <nav className="space-y-1">
              <button
                onClick={() => setActiveSection('dashboard')}
                className={`w-full flex items-center p-2.5 transition-colors ${
                  activeSection === 'dashboard' ? 'bg-[#FFB800] text-white' : 'hover:bg-gray-50'
                }`}
              >
                <LayoutDashboard className="w-5 h-5" />
                <span className="ml-3">Dashboard</span>
              </button>

              <button
                onClick={() => setActiveSection('account')}
                className={`w-full flex items-center p-2.5 transition-colors ${
                  activeSection === 'account' ? 'bg-[#FFB800] text-white' : 'hover:bg-gray-50'
                }`}
              >
                <User className="w-5 h-5" />
                <span className="ml-3">Account Settings</span>
              </button>
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-grow ml-30">
          {activeSection === 'dashboard' ? (
            <div className="w-full px-4 py-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Financial Summary Box */}
                <div className="bg-white rounded-[2.5rem] shadow-2xl p-4">
                  <h2 className="text-2xl font-bold mb-3">Financial Summary</h2>
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="bg-yellow-50 rounded-xl p-4">
                      <h3 className="text-sm text-gray-600 mb-1">Total Spent</h3>
                      <p className="text-2xl font-bold text-gray-900">₱{financialSummary.totalSpent.toFixed(2)}</p>
                    </div>
                    <div className="bg-blue-50 rounded-xl p-4">
                      <h3 className="text-sm text-gray-600 mb-1">Pending Payments</h3>
                      <p className="text-2xl font-bold text-gray-900">{financialSummary.pendingPayments}</p>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <h3 className="font-semibold text-lg mb-2">Recent Transactions</h3>
                    <div className="space-y-2 h-[calc(100%-12rem)] overflow-y-auto">
                      {financialSummary.recentTransactions.map((transaction) => (
                        <div key={transaction.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium">{transaction.serviceType}</p>
                            <p className="text-sm text-gray-500">{format(new Date(transaction.date), 'MMM d, yyyy')}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">₱{transaction.amount.toFixed(2)}</p>
                            <p className={`text-sm ${
                              transaction.status === 'paid' ? 'text-green-600' : 
                              transaction.status === 'pending' ? 'text-yellow-600' : 
                              'text-red-600'
                            }`}>
                              {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Service Requests Box */}
                <div className="bg-white rounded-[2.5rem] shadow-2xl p-4">
                  <h3 className="font-semibold text-xl mb-2">Service Requests</h3>
                  <div className="space-y-2 h-[calc(100vh-12rem)] overflow-y-auto pr-2">
                    {services.map((service) => (
                      <div key={service.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-medium">{service.serviceType}</h4>
                            <p className="text-sm text-gray-500">
                              {format(new Date(service.scheduledDate), 'MMM d, yyyy')} at {service.scheduledTime}
                            </p>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            service.status === 'completed' ? 'bg-green-100 text-green-800' :
                            service.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            service.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {service.status.charAt(0).toUpperCase() + service.status.slice(1)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{service.description}</p>
                        <div className="flex justify-between items-center mt-2">
                          <p className="text-sm text-gray-500">
                            Worker: <span className="font-medium">{service.workerName}</span>
                            {service.workerPhoneNumber && (
                              <span className="ml-2 text-xs bg-gray-100 px-2 py-0.5 rounded">
                                📞 {service.workerPhoneNumber}
                              </span>
                            )}
                          </p>
                          {service.status === 'completed' && (
                            <div className="flex items-center space-x-2">
                              {service.rating ? (
                                <div className="flex items-center text-sm text-amber-500">
                                  {[...Array(5)].map((_, i) => (
                                    <span key={i} className={i < service.rating! ? 'text-yellow-400' : 'text-gray-300'}>
                                      {i < service.rating! ? '★' : '☆'}
                                    </span>
                                  ))}
                                  <span className="ml-1 text-xs text-gray-500">Rated</span>
                                </div>
                              ) : (
                                <button
                                  onClick={() => handleCompleteClick(service.id)}
                                  className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-[#FFB800] hover:bg-[#e6a600] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFB800] transition-colors"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                                  </svg>
                                  Rate & Review
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="px-4 py-2">
              <div className="max-w-xl mx-auto bg-white rounded-[2.5rem] shadow-2xl p-6">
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
            </div>
          )}
        </div>
      </div>

      {/* Rating Modal */}
      <Dialog open={showRatingModal} onOpenChange={setShowRatingModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rate Your Service</DialogTitle>
            <DialogDescription>
              Please rate your experience with the service provider.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center space-x-2 my-4">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setRating(star)}
                className="focus:outline-none"
              >
                <Star
                  className={`w-8 h-8 ${
                    star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                  }`}
                />
              </button>
            ))}
          </div>
          <textarea
            value={review}
            onChange={(e) => setReview(e.target.value)}
            placeholder="Write your review (optional)"
            className="w-full p-2 border rounded-lg"
            rows={3}
          />
          <div className="flex justify-end space-x-2 mt-4">
            <button
              onClick={() => setShowRatingModal(false)}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              onClick={handleRatingSubmit}
              className="px-4 py-2 bg-yellow-400 text-white rounded-lg hover:bg-yellow-500 disabled:opacity-50"
              disabled={isSubmitting || rating === 0}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Rating'}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default ClientDashboard;