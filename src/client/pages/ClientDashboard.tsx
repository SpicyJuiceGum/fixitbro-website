import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { collection, query, where, getDocs, doc, updateDoc, getDoc, onSnapshot } from 'firebase/firestore';
import { db } from '@/server/firebase';
import { useToast } from '@/components/ui/use-toast';

interface WorkerData {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  address?: string;
}
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Star, User, Clock, Calendar, MapPin, CreditCard, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { format} from 'date-fns';

// Types
type ServiceStatus = 'pending' | 'accepted' | 'completed' | 'cancelled' | 'in-progress';
type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'cancelled';

interface ServiceRequest {
  id: string;
  clientId: string;
  workerId: string;
  serviceType: string;
  description: string;
  status: ServiceStatus;
  scheduledDate: string;
  scheduledTime: string;
  address: string;
  clientName: string;
  workerName: string;
  workerPhoneNumber?: string;
  rating?: number;
  review?: string | null;
  completedAt?: string;
  paymentStatus?: PaymentStatus;
  createdAt: string;
  updatedAt: string;
  price?: number;
}

interface Transaction {
  id: string;
  amount: number;
  date: string;
  formattedDate: string;
  status: PaymentStatus;
  serviceType: string;
}

interface FinancialSummary {
  totalSpent: number;
  pendingPayments: number;
  completedPayments: number;
  recentTransactions: Transaction[];
}

interface ProfileForm {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  address?: string;
}

const getStatusBadgeClass = (status: ServiceStatus) => {
  switch (status) {
    case 'completed':
      return 'bg-green-100 text-green-800';
    case 'in-progress':
      return 'bg-blue-100 text-blue-800';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800';
    case 'cancelled':
      return 'bg-red-100 text-red-800';
    case 'accepted':
      return 'bg-purple-100 text-purple-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const ClientDashboard: React.FC = () => {
  // Helper to unify status formatting between worker (enum) and client (kebab-case)
  const normalizeStatus = (statusRaw: string | undefined): ServiceStatus => {
    if (!statusRaw) return 'pending';
    const map: Record<string, ServiceStatus> = {
      'PENDING': 'pending',
      'ACCEPTED': 'accepted',
      'IN_PROGRESS': 'in-progress',
      'COMPLETED': 'completed',
      'CANCELLED': 'cancelled',
      'REJECTED': 'cancelled',
      'confirmed': 'in-progress', // Map 'confirmed' to 'in-progress' for client view
      'CONFIRMED': 'in-progress', // Also handle uppercase version
    };
    // If the raw status already matches expected formatting, just return it.
    return map[statusRaw] ?? (statusRaw as ServiceStatus);
  };

  // Hooks
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  // State for services and transactions
  const [services, setServices] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'accepted' | 'history'>('upcoming');
  const [showRatingModal, setShowRatingModal] = useState<boolean>(false);
  const [showWorkerModal, setShowWorkerModal] = useState<boolean>(false);
  const [workerDetails, setWorkerDetails] = useState<WorkerData | null>(null);
  const [financialSummary, setFinancialSummary] = useState<FinancialSummary>({
    totalSpent: 0,
    pendingPayments: 0,
    completedPayments: 0,
    recentTransactions: [],
  });
  const [profileForm, setProfileForm] = useState<ProfileForm>({
    firstName: userProfile?.firstName || '',
    lastName: userProfile?.lastName || '',
    email: user?.email || '',
    phoneNumber: userProfile?.phoneNumber || '',
    address: userProfile?.address || '',
  });
  const [rating, setRating] = useState<number>(0);
  const [review, setReview] = useState<string>('');
  const [initialLoad, setInitialLoad] = useState<boolean>(true);
  const [dataLoaded, setDataLoaded] = useState<boolean>(false);

  // Memoize toast to prevent unnecessary re-renders
  const stableToast = useCallback(toast, []);
  
  // Current service state for modals
  const [currentService, setCurrentService] = useState<ServiceRequest | null>(null);

  // Fetch worker details
  const fetchWorkerDetails = useCallback(async (workerId: string) => {
    if (!workerId) return null;

    try {
      const workerDoc = await getDoc(doc(db, 'users', workerId));
      if (workerDoc.exists()) {
        return workerDoc.data() as WorkerData;
      }
      return null;
    } catch (error) {
      console.error('Error fetching worker details:', error);
      return null;
    }
  }, []);

  // Handle service click
  const handleServiceClick = async (service: ServiceRequest) => {
    if (!service.workerId) return;
    
    setCurrentService(service);
    setLoading(true);
    try {
      const details = await fetchWorkerDetails(service.workerId);
      if (details) {
        setWorkerDetails(details);
        setShowWorkerModal(true);
      }
    } catch (error) {
      console.error('Error loading worker details:', error);
      toast({
        title: 'Error',
        description: 'Failed to load worker details',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // Set up real-time listener for payments
  useEffect(() => {
    if (!user || !dataLoaded) return;
    
    const paymentsRef = collection(db, 'payments');
    const paymentsQuery = query(paymentsRef, where('userId', '==', user.uid));
    
    const paymentsUnsubscribe = onSnapshot(paymentsQuery, 
      async (querySnapshot) => {
        try {
          let totalSpent = 0;
          let pendingPayments = 0;
          let completedPayments = 0;
          const recentTransactions: Transaction[] = [];
          
          querySnapshot.forEach((doc) => {
            const payment = doc.data();
            const amount = Number(payment.amount) || 0;
            const status = payment.status as PaymentStatus;
            
            if (status === 'paid') {
              totalSpent += amount;
              completedPayments += amount;
            } else if (status === 'pending' && payment.bookingStatus !== 'CANCELLED') {
              pendingPayments += amount;
            }
            
            recentTransactions.push({
              id: doc.id,
              amount,
              date: payment.updatedAt || payment.createdAt || new Date().toISOString(),
              formattedDate: new Date(payment.updatedAt || payment.createdAt || new Date().toISOString()).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              }),
              status: payment.bookingStatus === 'CANCELLED' ? 'cancelled' : status,
              serviceType: payment.serviceType || 'Service',
            });
          });
          
          setFinancialSummary({
            totalSpent,
            pendingPayments,
            completedPayments,
            recentTransactions: recentTransactions
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
              .slice(0, 5)
              .map(tx => ({
                ...tx,
                formattedDate: new Date(tx.date).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })
              })),
          });
        } catch (error) {
          console.error('Error processing payment data:', error);
          toast({
            title: 'Error',
            description: 'Failed to update payment information.',
            variant: 'destructive',
          });
        }
      },
      (error) => {
        console.error('Error listening to payments:', error);
        toast({
          title: 'Error',
          description: 'Failed to receive payment updates.',
          variant: 'destructive',
        });
      }
    );
    
    return () => paymentsUnsubscribe();
  }, [user, toast, dataLoaded]);

  // Memoize filtered and sorted services to prevent unnecessary re-renders
  const sortedFilteredServices = useMemo(() => {
    return services
      .filter(service => {
        switch (activeTab) {
          case 'upcoming':
            return ['pending', 'accepted', 'in-progress'].includes(service.status);
          case 'accepted':
            return service.status === 'in-progress';
          case 'history':
            return ['completed', 'cancelled'].includes(service.status);
          default:
            return false;
        }
      })
      .sort((a, b) => {
        const dateA = new Date(`${a.scheduledDate}T${a.scheduledTime}`).getTime();
        const dateB = new Date(`${b.scheduledDate}T${b.scheduledTime}`).getTime();
        return dateA - dateB; // Sort by soonest first
      });
  }, [services, activeTab]);
  
  // Handle initial data loading
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    // Only load data on initial mount or when explicitly needed
    if (initialLoad || location.state?.refresh) {
      const loadInitialData = async () => {
        try {
          setLoading(true);
          
          // Fetch services and financial data in parallel
          const [servicesData, financialData] = await Promise.all([
            fetchServices(),
            fetchFinancialData(),
          ]);
          
          setServices(servicesData);
          if (financialData) {
            setFinancialSummary(financialData);
          }
          
          if (location.state?.newBooking) {
            stableToast({ 
              title: 'Booking Confirmed!', 
              description: 'Your service request has been submitted successfully.' 
            });
            // Clear the state to prevent showing the toast again
            navigate('.', { state: {}, replace: true });
          }
          
          setDataLoaded(true);
          setInitialLoad(false);
        } catch (error) {
          console.error('Error loading dashboard data:', error);
          stableToast({
            title: 'Error',
            description: 'Failed to load dashboard data',
            variant: 'destructive',
          });
        } finally {
          setLoading(false);
        }
      };
      
      loadInitialData();
    }
  }, [user, initialLoad, location.state, navigate, stableToast]);

  // Set up real-time listeners after initial data load
  useEffect(() => {
    if (!user || !dataLoaded) return;
    
    const servicesRef = collection(db, 'serviceRequests');
    const servicesQuery = query(servicesRef, where('clientId', '==', user.uid));
    
    // Set up the real-time listener for services
    const servicesUnsubscribe = onSnapshot(servicesQuery, 
      async (querySnapshot) => {
        try {
          const servicesData = await Promise.all(
            querySnapshot.docs.map(async (docSnapshot) => {
              const data = docSnapshot.data();
              let workerName = 'Not Assigned';
              let workerPhoneNumber = '';
              
              if (data.workerId) {
                try {
                  const workerDoc = await getDoc(doc(db, 'users', data.workerId));
                  if (workerDoc.exists()) {
                    const workerData = workerDoc.data() as WorkerData;
                    workerName = `${workerData.firstName || ''} ${workerData.lastName || ''}`.trim();
                    workerPhoneNumber = workerData.phoneNumber || '';
                  }
                } catch (error) {
                  console.error('Error fetching worker details:', error);
                }
              }
              
              return {
                id: docSnapshot.id,
                ...data,
                workerName,
                workerPhoneNumber,
                status: normalizeStatus(data.status),
                paymentStatus: data.paymentStatus || 'pending',
                createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
                updatedAt: data.updatedAt?.toDate?.()?.toISOString() || new Date().toISOString(),
              } as ServiceRequest;
            })
          );
          
          // Sort services by createdAt in descending order (newest first)
          const sortedServices = servicesData.sort((a, b) => 
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          
          setServices(sortedServices);
        } catch (error) {
          console.error('Error processing service data:', error);
          toast({
            title: 'Error',
            description: 'Failed to update service information.',
            variant: 'destructive',
          });
        }
      },
      (error) => {
        console.error('Error listening to services:', error);
        toast({
          title: 'Error',
          description: 'Failed to receive service updates.',
          variant: 'destructive',
        });
      }
    );
    
    // Clean up the listener when the component unmounts
    return () => servicesUnsubscribe();
  }, [user, toast, dataLoaded]);
  
  // Initial fetch for services (only runs once on mount)
  const fetchServices = useCallback(async () => {
    if (!user) return [];
    
    try {
      const servicesRef = collection(db, 'serviceRequests');
      const q = query(servicesRef, where('clientId', '==', user.uid));
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) return [];
      
      const servicesData = await Promise.all(
        querySnapshot.docs.map(async (docSnapshot) => {
          const data = docSnapshot.data();
          let workerName = 'Not Assigned';
          let workerPhoneNumber = '';
          
          if (data.workerId) {
            try {
              const workerDoc = await getDoc(doc(db, 'users', data.workerId));
              if (workerDoc.exists()) {
                const workerData = workerDoc.data() as WorkerData;
                workerName = `${workerData.firstName || ''} ${workerData.lastName || ''}`.trim();
                workerPhoneNumber = workerData.phoneNumber || '';
              }
            } catch (error) {
              console.error('Error fetching worker details:', error);
            }
          }
          
          return {
            id: docSnapshot.id,
            ...data,
            workerName,
            workerPhoneNumber,
            status: normalizeStatus(data.status),
            paymentStatus: data.paymentStatus || 'pending',
            createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
            updatedAt: data.updatedAt?.toDate?.()?.toISOString() || new Date().toISOString(),
          } as ServiceRequest;
        })
      );
      
      return servicesData.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } catch (error) {
      console.error('Error fetching services:', error);
      toast({
        title: 'Error',
        description: 'Failed to load services. Please try again.',
        variant: 'destructive',
      });
      return [];
    }
  }, [user, toast]);

  // Fetch financial data without setting state directly
  const fetchFinancialData = useCallback(async (): Promise<FinancialSummary | null> => {
    if (!user) return null;
    
    try {
      const servicesRef = collection(db, 'serviceRequests');
      const q = query(servicesRef, where('clientId', '==', user.uid));
      const querySnapshot = await getDocs(q);
      
      let totalSpent = 0;
      let pendingPayments = 0;
      let completedPayments = 0;
      const recentTransactions: Transaction[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        const amount = data.price || 0;
        const status = data.paymentStatus || 'pending';
        const transactionDate = data.updatedAt || data.createdAt || new Date().toISOString();
        const formattedDate = new Date(transactionDate).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
        
        if (status === 'paid') {
          totalSpent += amount;
          completedPayments += amount;
        } else {
          pendingPayments += amount;
        }
        
        recentTransactions.push({
          id: doc.id,
          amount,
          date: transactionDate,
          formattedDate,
          status,
          serviceType: data.serviceType || 'Service',
        });
      });
      
      return {
        totalSpent,
        pendingPayments,
        completedPayments,
        recentTransactions: recentTransactions
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          .slice(0, 5)
          .map(tx => ({
            ...tx,
            formattedDate: new Date(tx.date).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })
          })),
      };
    } catch (error) {
      console.error('Error fetching financial data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load financial data',
        variant: 'destructive',
      });
      return null;
    }
  }, [user, toast]);

  // Load data on component mount, when component receives focus, or when navigating with refresh flag
  useEffect(() => {
    const loadData = async () => {
      if (!user) {
        navigate('/login');
        return;
      }
      
      try {
        setLoading(true);
        const [servicesData, financialData] = await Promise.all([
          fetchServices(),
          fetchFinancialData(),
        ]);
        
        setServices(servicesData);
        if (financialData) {
          setFinancialSummary(financialData);
        }
        
        // If we have a new booking in location state, show a success message
        if (location.state?.newBooking) {
          toast({
            title: 'Booking Confirmed!',
            description: 'Your service request has been submitted successfully.',
          });
          // Clear the navigation state
          navigate('.', { state: {}, replace: true });
        }
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
        setInitialLoad(false);
      }
    };
    
    // Load data on mount or when navigation state indicates a refresh is needed
    if (initialLoad || location.state?.refresh) {
      loadData();
    }
    
    // Refresh data when the window receives focus
    const handleFocus = () => {
      if (document.visibilityState === 'visible' && location.state?.refresh) {
        loadData();
      }
    };
    
    window.addEventListener('visibilitychange', handleFocus);
    
    return () => {
      window.removeEventListener('visibilitychange', handleFocus);
    };
  }, [user, navigate, fetchServices, fetchFinancialData, location.state, initialLoad, toast]);

  // Handle service rating submission
  const handleRateService = async () => {
    if (!currentService || !user || !rating) return;
    
    try {
      setLoading(true);
      
      // Update service request with rating and review
      const serviceRef = doc(db, 'serviceRequests', currentService.id);
      await updateDoc(serviceRef, {
        rating,
        review: review.trim() || null,
        status: 'completed',
        updatedAt: new Date().toISOString(),
      });
      
      // Update local state
      setServices(prevServices =>
        prevServices.map(s =>
          s.id === currentService.id
            ? { ...s, rating, review, status: 'completed' }
            : s
        )
      );
      
      toast({
        title: 'Thank you for your feedback!',
        description: 'Your rating has been submitted successfully.',
      });
      
      // Reset form
      setShowRatingModal(false);
      setRating(0);
      setReview('');
      setCurrentService(null);
    } catch (error) {
      console.error('Error submitting rating:', error);
      toast({
        title: 'Error',
        description: 'Failed to submit rating. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle profile update
  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    try {
      setLoading(true);
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        ...profileForm,
        updatedAt: new Date().toISOString(),
      });
      
      toast({
        title: 'Success',
        description: 'Profile updated successfully',
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: 'Error',
        description: 'Failed to update profile',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // Filter and sort services based on active tab
  const filteredServices = useMemo(() => {
    return services
      .filter(service => {
        if (activeTab === 'upcoming') {
          return ['pending', 'accepted', 'in-progress'].includes(service.status);
        }
        return ['completed', 'cancelled'].includes(service.status);
      })
      .sort((a, b) => {
        // Combine scheduled date and time for comparison
        const dateA = new Date(`${a.scheduledDate}T${a.scheduledTime}`).getTime();
        const dateB = new Date(`${b.scheduledDate}T${b.scheduledTime}`).getTime();
  
        // Sort by closest date first (ascending order)
        return dateA - dateB;
      });
  }, [services, activeTab]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Welcome back, {userProfile?.firstName || 'User'}! Here's what's happening with your services.
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-blue-100 rounded-md p-3">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dt className="text-sm font-medium text-gray-500 truncate">Upcoming Services</dt>
                  <dd className="flex items-baseline">
                    <div className="text-2xl font-semibold text-gray-900">
                      {services.filter(s => ['pending', 'accepted', 'in-progress'].includes(s.status)).length}
                    </div>
                  </dd>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-green-100 rounded-md p-3">
                  <Clock className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dt className="text-sm font-medium text-gray-500 truncate">Completed Services</dt>
                  <dd className="flex items-baseline">
                    <div className="text-2xl font-semibold text-gray-900">
                      {services.filter(s => s.status === 'completed').length}
                    </div>
                  </dd>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Services Section */}
          <div className="lg:col-span-2">
            {/* Make the entire card scrollable */}
            <div className="bg-white shadow overflow-hidden sm:rounded-lg h-[1050px] overflow-y-auto">
              {/* Header (sticky if desired) */}
              <div className="px-4 py-5 sm:px-6 border-b border-gray-200 sticky top-0 bg-white z-10">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">My Services</h3>
                  <div className="flex rounded-md shadow-sm">
                    <button
                      type="button"
                      onClick={() => setActiveTab('upcoming')}
                      className={`px-4 py-2 text-sm font-medium rounded-l-md ${
                        activeTab === 'upcoming'
                          ? 'bg-blue-600 text-white'
                          : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                      }`}
                    >
                      Upcoming
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('history')}
                      className={`px-4 py-2 text-sm font-medium rounded-r-md ${
                        activeTab === 'history'
                          ? 'bg-blue-600 text-white'
                          : 'bg-white text-gray-700 hover:bg-gray-50 border-t border-b border-r border-gray-300'
                      }`}
                    >
                      History
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="divide-y divide-gray-200">
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-gray-400" />
                    <p className="mt-2 text-sm text-gray-500">Loading services...</p>
                  </div>
                ) : sortedFilteredServices.length === 0 ? (
                  <div className="p-6 text-center">
                    <p className="text-gray-500">No {activeTab} services found.</p>
                    {activeTab === 'upcoming' && (
                      <button
                        onClick={() => navigate('/services')}
                        className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-yellow-500 hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
                      >
                        Book a New Service
                      </button>
                    )}
                  </div>
                ) : (
                  sortedFilteredServices.map((service) => (
                    <div 
                      key={service.id} 
                      className="p-6 border-b border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => handleServiceClick(service)}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex-1">
                          <div className="flex items-center">
                            <h4 className="text-lg font-medium text-gray-900">{service.serviceType}</h4>
                            <span className={`ml-2 px-2 py-1 text-xs font-medium rounded-full ${getStatusBadgeClass(service.status)}`}>
                              {service.status.replace('-', ' ')}
                            </span>
                          </div>
                          
                          {/* Worker Details - Always Visible */}
                          {service.workerName && (
                            <div className="mt-2 pl-2 border-l-2 border-blue-200">
                              <div className="flex items-center">
                                <User className="h-4 w-4 text-gray-500 mr-2" />
                                <span className="font-medium">{service.workerName}</span>
                              </div>
                              {service.workerPhoneNumber && (
                                <a 
                                  href={`tel:${service.workerPhoneNumber}`}
                                  className="flex items-center text-blue-600 hover:underline text-sm mt-1"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <svg className="h-3.5 w-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                  </svg>
                                  {service.workerPhoneNumber}
                                </a>
                              )}
                            </div>
                          )}
                          <div className="mt-2 text-sm text-gray-500 space-y-1">
                            {service.description && (
                              <p className="text-gray-700">{service.description}</p>
                            )}
                            <p className="flex items-center">
                              <Calendar className="h-4 w-4 mr-1 flex-shrink-0" />
                              {new Date(service.scheduledDate).toLocaleDateString()} at {service.scheduledTime}
                            </p>
                            {service.address && (
                              <p className="flex items-start">
                                <MapPin className="h-4 w-4 mr-1 mt-0.5 flex-shrink-0" />
                                <span>{service.address}</span>
                              </p>
                            )}
                            {service.workerName && (
                              <div className="mt-2">
                                <p className="font-medium text-gray-700">Assigned Worker</p>
                                <div className="mt-1 pl-2 border-l-2 border-gray-200">
                                  <p className="flex items-center">
                                    <User className="h-4 w-4 mr-1 flex-shrink-0" />
                                    {service.workerName}
                                  </p>
                                  {service.workerPhoneNumber && (
                                    <div className="mt-1 flex items-center">
                                      <a 
                                        href={`tel:${service.workerPhoneNumber}`}
                                        className="flex items-center text-blue-600 hover:text-blue-800"
                                      >
                                        <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                        </svg>
                                        {service.workerPhoneNumber}
                                      </a>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                            {service.price && (
                              <div className="mt-2 pt-2 border-t border-gray-100">
                                <p className="flex items-center font-medium">
                                  <CreditCard className="h-4 w-4 mr-1 flex-shrink-0" />
                                  ₱{service.price.toFixed(2)} - {service.paymentStatus || 'Payment pending'}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="mt-4 sm:mt-0 sm:ml-4 flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                          {service.status === 'completed' && !service.rating ? (
                            <button
                              onClick={() => {
                                setCurrentService(service);
                                setShowRatingModal(true);
                              }}
                              className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            >
                              Rate Service
                            </button>
                          ) : service.status === 'accepted' && service.paymentStatus !== 'paid' ? (
                            <button
                              onClick={() => {
                                navigate('/payment', {
                                  state: {
                                    bookingData: {
                                      id: service.id,
                                      workerId: service.workerId,
                                      workerName: service.workerName,
                                      serviceType: service.serviceType,
                                      price: service.price,
                                      scheduledDate: service.scheduledDate,
                                      scheduledTime: service.scheduledTime,
                                      address: service.address,
                                    },
                                  },
                                });
                              }}
                              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-yellow-500 hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
                            >
                              Proceed to Payment
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Recent Transactions */}
          <div>
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
              <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Transactions</h3>
                <p className="mt-1 text-sm text-gray-500">Your recent payment history</p>
              </div>
              <div className="divide-y divide-gray-200">
                {financialSummary.recentTransactions.filter(t => t.status !== 'pending').length === 0 ? (
                  <div className="p-6 text-center">
                    <p className="text-gray-500">No recent transactions</p>
                  </div>
                ) : (
                  financialSummary.recentTransactions
                    .filter(transaction => transaction.status !== 'pending')
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .slice(0, 5) // Show only the 5 most recent non-pending transactions
                    .map((transaction) => (
                      <div key={transaction.id} className="p-4 border-b border-gray-100 hover:bg-gray-50">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="flex items-center">
                              <p className="text-sm font-medium text-gray-900">{transaction.serviceType}</p>
                              <p className="ml-2 text-xs text-gray-500">{transaction.formattedDate}</p>
                              {transaction.status === 'paid' && (
                                <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                                  Paid
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-500 mt-1">
                              {format(new Date(transaction.date), 'MMM d, yyyy h:mm a')}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className={`text-sm font-medium ${
                              transaction.status === 'paid' ? 'text-green-600' : 'text-gray-900'
                            }`}>
                              ₱{transaction.amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </p>
                            {transaction.status === 'pending' && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                Pending
                              </span>
                            )}
                            {transaction.status === 'cancelled' && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                Cancelled
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>

            {/* Profile Card */}
            <div className="mt-6 bg-white shadow overflow-hidden sm:rounded-lg">
              <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                <h3 className="text-lg leading-6 font-medium text-gray-900">My Profile</h3>
                <p className="mt-1 text-sm text-gray-500">Manage your account information</p>
              </div>
              <div className="p-6">
                <form onSubmit={handleProfileUpdate}>
                  <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                    <div className="sm:col-span-3">
                      <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
                        First name
                      </label>
                      <input
                        type="text"
                        id="firstName"
                        value={profileForm.firstName}
                        onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
                        Last name
                      </label>
                      <input
                        type="text"
                        id="lastName"
                        value={profileForm.lastName}
                        onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </div>

                    <div className="sm:col-span-4">
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                        Email address
                      </label>
                      <input
                        type="email"
                        id="email"
                        value={profileForm.email}
                        disabled
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 bg-gray-50 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </div>

                    <div className="sm:col-span-4">
                      <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700">
                        Phone number
                      </label>
                      <input
                        type="tel"
                        id="phoneNumber"
                        value={profileForm.phoneNumber}
                        onChange={(e) => setProfileForm({ ...profileForm, phoneNumber: e.target.value })}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </div>

                    <div className="sm:col-span-6">
                      <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                        Address
                      </label>
                      <textarea
                        id="address"
                        rows={3}
                        value={profileForm.address || ''}
                        onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </div>
                  </div>

                  <div className="mt-6">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Rating Modal */}
      <Dialog open={showRatingModal} onOpenChange={setShowRatingModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Rate Your Experience</DialogTitle>
            <DialogDescription>
              How would you rate your recent service with us?
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <div className="flex justify-center mb-6">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 focus:outline-none"
                >
                  <Star
                    className={`h-10 w-10 ${
                      star <= rating ? 'text-yellow-400' : 'text-gray-300'
                    }`}
                    fill={star <= rating ? 'currentColor' : 'none'}
                  />
                </button>
              ))}
            </div>
            
            <div className="mt-4">
              <label htmlFor="review" className="block text-sm font-medium text-gray-700 mb-1">
                Leave a review (optional)
              </label>
              <textarea
                id="review"
                rows={3}
                value={review}
                onChange={(e) => setReview(e.target.value)}
                className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="Share your experience..."
              />
            </div>
          </div>
          
          <div className="mt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => {
                setShowRatingModal(false);
                setRating(0);
                setReview('');
                setCurrentService(null);
              }}
              className="inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleRateService}
              disabled={rating === 0 || loading}
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Worker Details Modal */}
      <Dialog open={showWorkerModal} onOpenChange={setShowWorkerModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Worker Details</DialogTitle>
            <DialogDescription>
              Contact information for the assigned worker
            </DialogDescription>
          </DialogHeader>
          
          {workerDetails && currentService && (
            <div className="space-y-4 py-4">
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0 h-16 w-16 rounded-full bg-gray-200 flex items-center justify-center">
                  {workerDetails?.firstName?.[0]}{workerDetails?.lastName?.[0]}
                </div>
                <div>
                  <h3 className="text-lg font-medium">
                    {workerDetails?.firstName} {workerDetails?.lastName}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {currentService?.serviceType} Specialist
                  </p>
                </div>
              </div>
              
              <div className="space-y-2">
                {workerDetails?.phoneNumber && (
                  <div className="flex items-center">
                    <svg className="h-5 w-5 text-gray-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <a 
                      href={`tel:${workerDetails?.phoneNumber}`}
                      className="text-blue-600 hover:underline"
                    >
                      {workerDetails?.phoneNumber}
                    </a>
                  </div>
                )}
                
                {workerDetails?.address && (
                  <div className="flex items-start">
                    <MapPin className="h-5 w-5 text-gray-500 mr-2 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{workerDetails?.address}</span>
                  </div>
                )}
                
                {currentService && (
                  <div className="pt-4 mt-4 border-t">
                    <h4 className="font-medium mb-2">Service Details</h4>
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Status:</span> {currentService?.status ?? 'N/A'}
                    </p>
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Scheduled:</span> {currentService?.scheduledDate ? `${new Date(currentService.scheduledDate).toLocaleDateString()} at ${currentService.scheduledTime}` : 'Not scheduled'}
                    </p>
                    {currentService?.price !== undefined && (
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Price:</span> ₱{currentService?.price?.toFixed(2)}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      
      <Footer />
    </div>
  );
};

export default ClientDashboard;
