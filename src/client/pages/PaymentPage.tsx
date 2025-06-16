import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { doc, getDoc, updateDoc, addDoc, collection, DocumentData } from 'firebase/firestore';
import { db } from '@/server/firebase';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import LoadingPage from '@/components/ui/LoadingPage';
import { useToast } from '@/components/ui/use-toast';
import { createPayment, PaymentResponse } from '@/services/PaymentService';
import { useAuth } from '@/context/AuthContext';

export const PaymentPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, userProfile } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [bookingData, setBookingData] = useState<BookingData | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'GCASH' | 'PAYMAYA'>('GCASH');
  const [workerData, setWorkerData] = useState<DocumentData | null>(null);
  const [loadingWorker, setLoadingWorker] = useState(true);

  // Service fee calculation
  const serviceType = bookingData?.serviceType || 'General Service';
  const baseServiceFee = workerData?.availability?.servicePrice || 500; // Default to 500 if no price set
  const serviceFee = Number(baseServiceFee);
  const platformFee = parseFloat((serviceFee * 0.05).toFixed(2)); // 5% platform fee with 2 decimal places
  const totalAmount = parseFloat((serviceFee + platformFee).toFixed(2)); // Total with 2 decimal places

  interface BookingData { // Added BookingData interface
    id: string;
    serviceType: string;
    workerName: string;
    scheduledDate: string;
    scheduledTime: string;
    address: string;
    workerId: string;
  }

  // Fetch worker data when booking data is available
  useEffect(() => {
    const fetchWorkerData = async (workerId: string) => {
      try {
        const workerDoc = await getDoc(doc(db, 'workers', workerId));
        if (workerDoc.exists()) {
          setWorkerData(workerDoc.data());
        }
      } catch (error) {
        console.error('Error fetching worker data:', error);
        toast({
          title: 'Error',
          description: 'Failed to load worker details',
          variant: 'destructive',
        });
      } finally {
        setLoadingWorker(false);
      }
    };

    if (bookingData?.workerId) {
      fetchWorkerData(bookingData.workerId);
    } else {
      setLoadingWorker(false);
    }
  }, [bookingData?.workerId, toast]);

  useEffect(() => {
    // Extract booking details from location state or URL parameters
    const fetchBookingData = async () => {
      try {
        if (location.state?.bookingData) {
          setBookingData(location.state.bookingData);
          setLoading(false);
          return;
        }
        
        // If no state, try to get from URL param
        const bookingId = new URLSearchParams(location.search).get('bookingId');
        if (!bookingId) {
          throw new Error('No booking information found');
        }
        
        const bookingDoc = await getDoc(doc(db, 'serviceRequests', bookingId));
        if (!bookingDoc.exists()) {
          throw new Error('Booking not found');
        }
        
        setBookingData({ id: bookingDoc.id, ...bookingDoc.data() } as BookingData); // Added type assertion
      } catch (error: unknown) { // Changed any to unknown
        toast({
          title: 'Error',
          description: (error instanceof Error ? error.message : String(error)) || 'Failed to load booking details',
          variant: 'destructive',
        });
        navigate('/client-dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchBookingData();
  }, [location, navigate, toast]);

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessingPayment(true);

    try {
      if (!user || !bookingData) {
        throw new Error('Missing required information');
      }

      // Calculate worker's earnings (amount - platformFee)
      const workerEarnings = totalAmount - platformFee;
      
      // Create payment record in Firebase
      const paymentRef = await addDoc(collection(db, 'payments'), {
        bookingId: bookingData.id,
        userId: user.uid,
        workerId: bookingData.workerId, // Ensure workerId is saved
        amount: totalAmount,
        serviceFee: serviceFee,
        platformFee: platformFee,
        workerEarnings: workerEarnings, // Add worker's earnings
        serviceType: serviceType,
        status: 'pending',
        paymentMethod: paymentMethod,
        createdAt: new Date().toISOString(),
      });

      // Generate unique external ID for payment
      const externalID = `FIB-${Date.now()}-${paymentRef.id.substring(0, 8)}`;

      // Update payment record with external ID
      await updateDoc(paymentRef, {
        externalID: externalID
      });

      // Create a transaction ledger entry as well
      await addDoc(collection(db, 'transactions'), {
        paymentId: paymentRef.id,
        externalID,
        bookingId: bookingData.id,
        userId: user.uid,
        workerId: bookingData.workerId,
        amount: totalAmount,
        serviceFee,
        platformFee,
        workerEarnings: workerEarnings, // Add worker's earnings to transaction
        serviceType,
        status: 'pending',
        paymentMethod,
        createdAt: new Date().toISOString(),
      });

      // Create Xendit payment
      const paymentRequest = {
        externalID: externalID,
        amount: totalAmount,
        payer: {
          email: userProfile?.email || user.email || '',
          name: `${userProfile?.firstName || ''} ${userProfile?.lastName || ''}`,
          phone: userProfile?.phoneNumber || '',
        },
        description: `Payment for ${serviceType} service`,
        paymentMethod: paymentMethod,
        redirectURL: `${window.location.origin}/payment-confirmation?paymentId=${paymentRef.id}`,
        cancelRedirectURL: `${window.location.origin}/client/dashboard?payment_cancelled=true`, // Modified cancel redirect URL
        webhookURL: `${window.location.origin}/api/payment-webhook`,
      };

      const paymentResponse = await createPayment(paymentRequest);

      // Update payment record with Xendit payment ID
      await updateDoc(paymentRef, {
        xenditId: paymentResponse.id,
        paymentUrl: paymentResponse.paymentURL,
      });

      // Redirect to payment URL
      window.location.href = paymentResponse.paymentURL;

    } catch (error: unknown) { // Changed any to unknown
      toast({
        title: 'Payment Error',
        description: (error instanceof Error ? error.message : String(error)) || 'Failed to process payment',
        variant: 'destructive',
      });
      setProcessingPayment(false);
    }
  };

  if (loading || loadingWorker) return <LoadingPage />;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-lg mx-auto bg-white rounded-3xl shadow-xl p-8">
          <h1 className="text-3xl font-bold text-center mb-6">Payment Details</h1>
          
          {/* Booking Summary */}
          <div className="bg-yellow-50 rounded-xl p-4 mb-6">
            <h2 className="font-semibold text-lg mb-2">Booking Summary</h2>
            <div className="space-y-2 text-sm">
              <p><span className="font-medium">Service:</span> {serviceType}</p>
              <p><span className="font-medium">Worker:</span> {bookingData?.workerName}</p>
              <p><span className="font-medium">Date:</span> {bookingData?.scheduledDate ? new Date(bookingData.scheduledDate).toLocaleDateString() : 'N/A'}</p>
              <p><span className="font-medium">Time:</span> {bookingData?.scheduledTime}</p>
              <p><span className="font-medium">Address:</span> {bookingData?.address}</p>
            </div>
          </div>
          
          {/* Payment Form */}
          <form onSubmit={handlePayment}>
            <div className="mb-6">
              <h2 className="font-semibold text-lg mb-3">Payment Breakdown</h2>
              <div className="flex justify-between py-2 border-b">
                <span>Service Fee</span>
                <span>₱ {serviceFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span>Platform Fee</span>
                <span>₱ {platformFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-3 font-bold text-lg">
                <span>Total</span>
                <span>₱ {totalAmount.toFixed(2)}</span>
              </div>
            </div>
            
            {/* Payment Method */}
            <div className="mb-6">
              <h2 className="font-semibold text-lg mb-3">Select Payment Method</h2>
              <div className="grid grid-cols-2 gap-4">
                <div 
                  className={`border rounded-xl p-4 flex items-center justify-center cursor-pointer transition ${paymentMethod === 'GCASH' ? 'border-blue-500 bg-blue-50' : ''}`}
                  onClick={() => setPaymentMethod('GCASH')}
                >
                  <div className="text-center">
                    <div className="w-12 h-12 bg-blue-500 rounded-full mx-auto mb-2 flex items-center justify-center">
                      <span className="text-white font-bold">G</span>
                    </div>
                    <span>GCash</span>
                  </div>
                </div>
                <div 
                  className={`border rounded-xl p-4 flex items-center justify-center cursor-pointer transition ${paymentMethod === 'PAYMAYA' ? 'border-purple-500 bg-purple-50' : ''}`}
                  onClick={() => setPaymentMethod('PAYMAYA')}
                >
                  <div className="text-center">
                    <div className="w-12 h-12 bg-purple-500 rounded-full mx-auto mb-2 flex items-center justify-center">
                      <span className="text-white font-bold">P</span>
                    </div>
                    <span>PayMaya</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col gap-3">
              <button
                type="submit"
                className="w-full py-3 bg-yellow-400 hover:bg-yellow-500 text-white rounded-full text-lg font-semibold transition disabled:opacity-60"
                disabled={processingPayment}
              >
                {processingPayment ? (
                  <div className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing Payment...
                  </div>
                ) : `Pay ₱${totalAmount.toFixed(2)}`}
              </button>
              <button 
                type="button"
                className="text-gray-600 text-sm underline"
                onClick={() => bookingData && navigate(`/service-schedule/${bookingData.workerId}`)}
                disabled={processingPayment}
              >
                Cancel and return to booking
              </button>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PaymentPage;