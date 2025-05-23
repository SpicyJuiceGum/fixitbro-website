import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/server/firebase';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import LoadingPage from '@/components/ui/LoadingPage';
import { useToast } from '@/components/ui/use-toast';
import { checkPaymentStatus } from '@/services/PaymentService';

// Define interfaces for type safety
interface PaymentData {
  id: string;
  bookingId: string;
  userId: string;
  amount: number;
  status: 'pending' | 'paid' | 'failed' | 'expired' | 'canceled';
  paymentMethod: 'GCASH' | 'PAYMAYA';
  serviceFee?: number;
  platformFee?: number;
  serviceType?: string;
  externalID?: string;
  xenditId?: string;
  paymentUrl?: string;
  createdAt: string;
  updatedAt?: string;
  webhookData?: any; // eslint-disable-line @typescript-eslint/no-explicit-any
}

interface BookingData {
  id: string;
  workerId: string;
  workerName: string;
  scheduledDate: string;
  scheduledTime: string;
  address: string;
  serviceType: string;
  status: string;
  paymentStatus: string;
  emergencyContact?: string;
  clientId: string;
  createdAt: string;
  updatedAt?: string;
}

export const PaymentConfirmation: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState<'PAID' | 'FAILED' | 'PENDING' | 'EXPIRED'>('PENDING');
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
  const [bookingData, setBookingData] = useState<BookingData | null>(null);

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        setVerifying(true);
        
        // Get payment ID from URL parameters or status from redirect
        const paymentId = new URLSearchParams(location.search).get('paymentId');
        const statusFromUrl = new URLSearchParams(location.search).get('status');
        
        if (!paymentId) {
          if (statusFromUrl === 'failed') {
            setPaymentStatus('FAILED');
            setVerifying(false);
            return;
          }
          throw new Error('Payment ID not found');
        }

        // Get payment details from Firebase
        const paymentDoc = await getDoc(doc(db, 'payments', paymentId));
        if (!paymentDoc.exists()) {
          throw new Error('Payment not found');
        }

        const payment = { id: paymentDoc.id, ...paymentDoc.data() } as PaymentData;
        setPaymentData(payment);
        
        // Get booking data
        if (payment.bookingId) {
          const bookingDoc = await getDoc(doc(db, 'serviceRequests', payment.bookingId));
          if (bookingDoc.exists()) {
            setBookingData({ id: bookingDoc.id, ...bookingDoc.data() } as BookingData);
          }
        }

        // If payment status is already determined from Firebase
        const currentStatus = payment.status;
        if (currentStatus === 'paid') {
          setPaymentStatus('PAID');
          setVerifying(false);
          return;
        } else if (currentStatus === 'failed') {
          setPaymentStatus('FAILED');
          setVerifying(false);
          return;
        } else if (currentStatus === 'expired') {
          setPaymentStatus('EXPIRED');
          setVerifying(false);
          return;
        }
        
        // Check payment status from Xendit if available
        if (payment.xenditId) {
          try {
            const status = await checkPaymentStatus(payment.xenditId);
            
            // Map Xendit status to our internal status
            const internalStatus = 
              status === 'SUCCEEDED' ? 'paid' : 
              status === 'FAILED' ? 'failed' :
              status === 'EXPIRED' ? 'expired' : 'pending';
            
            // Update payment status in Firebase
            await updateDoc(doc(db, 'payments', paymentId), {
              status: internalStatus,
              updatedAt: new Date().toISOString(),
            });
            
            setPaymentStatus(
              status === 'SUCCEEDED' ? 'PAID' : 
              status === 'FAILED' ? 'FAILED' :
              status === 'EXPIRED' ? 'EXPIRED' : 'PENDING'
            );

            // If payment was successful, update the service request status
            if (status === 'SUCCEEDED' && payment.bookingId) {
              await updateDoc(doc(db, 'serviceRequests', payment.bookingId), {
                status: 'confirmed',
                paymentStatus: 'paid',
                updatedAt: new Date().toISOString(),
              });
              
              toast({
                title: 'Payment Successful',
                description: 'Your booking has been confirmed!',
              });
            }
          } catch (error) {
            console.error('Error checking Xendit payment status:', error);
            // If we can't check with Xendit, use the existing status
            const existingStatus = payment.status;
            if (existingStatus === 'paid') {
              setPaymentStatus('PAID');
            } else if (existingStatus === 'failed') {
              setPaymentStatus('FAILED');
            } else if (existingStatus === 'expired') {
              setPaymentStatus('EXPIRED');
            } else {
              setPaymentStatus('PENDING');
            }
          }
        }
      } catch (error: unknown) { // Changed from any to unknown
        toast({
          title: 'Error',
          description: (error instanceof Error ? error.message : String(error)) || 'Failed to verify payment',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
        setVerifying(false);
      }
    };

    verifyPayment();
  }, [location.search, toast]);

  const handleReturn = () => {
    navigate('/client/dashboard');
  };

  const handleRetry = () => {
    if (paymentData?.bookingId) {
      navigate(`/payment?bookingId=${paymentData.bookingId}`);
    } else {
      navigate('/client/dashboard');
    }
  };
  
  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
  
  const formatTime = (timeString: string) => {
    if (!timeString) return 'N/A';
    return timeString;
  };

  if (loading) return <LoadingPage />;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 py-12 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 text-center">
          {verifying ? (
            <>
              <div className="flex flex-col items-center justify-center mb-6">
                <div className="w-20 h-20 mb-4">
                  <svg className="animate-spin h-20 w-20 text-yellow-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </div>
                <h1 className="text-3xl font-bold mb-2">Verifying Payment</h1>
                <p className="text-gray-600 mb-6">
                  Please wait while we verify your payment status...
                </p>
              </div>
            </>
          ) : paymentStatus === 'PAID' ? (
            <>
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
              <h1 className="text-3xl font-bold mb-2">Payment Successful!</h1>
              <p className="text-gray-600 mb-6">
                Your booking has been confirmed. You can view details in your dashboard.
              </p>
              
              {bookingData && (
                <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left">
                  <h2 className="font-semibold text-lg mb-2">Booking Summary</h2>
                  <div className="space-y-2 text-sm">
                    <p><span className="font-medium">Service:</span> {bookingData.serviceType}</p>
                    <p><span className="font-medium">Worker:</span> {bookingData.workerName}</p>
                    <p><span className="font-medium">Date:</span> {formatDate(bookingData.scheduledDate)}</p>
                    <p><span className="font-medium">Time:</span> {formatTime(bookingData.scheduledTime)}</p>
                    <p><span className="font-medium">Address:</span> {bookingData.address}</p>
                    <p><span className="font-medium">Amount Paid:</span> ₱ {paymentData?.amount?.toFixed(2) || 'N/A'}</p>
                  </div>
                </div>
              )}
              
              <button
                onClick={handleReturn}
                className="w-full py-3 bg-yellow-400 hover:bg-yellow-500 text-white rounded-full text-lg font-semibold transition"
              >
                Return to Dashboard
              </button>
            </>
          ) : paymentStatus === 'FAILED' ? (
            <>
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </div>
              <h1 className="text-3xl font-bold mb-2">Payment Failed</h1>
              <p className="text-gray-600 mb-6">
                We couldn't process your payment. Please try again or use a different payment method.
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={handleRetry}
                  className="w-full py-3 bg-yellow-400 hover:bg-yellow-500 text-white rounded-full text-lg font-semibold transition"
                >
                  Retry Payment
                </button>
                <button
                  onClick={handleReturn}
                  className="text-gray-600 text-sm underline"
                >
                  Return to Dashboard
                </button>
              </div>
            </>
          ) : paymentStatus === 'EXPIRED' ? (
            <>
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <h1 className="text-3xl font-bold mb-2">Payment Expired</h1>
              <p className="text-gray-600 mb-6">
                Your payment session has expired. Please try booking again.
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={handleRetry}
                  className="w-full py-3 bg-yellow-400 hover:bg-yellow-500 text-white rounded-full text-lg font-semibold transition"
                >
                  Retry Payment
                </button>
                <button
                  onClick={handleReturn}
                  className="text-gray-600 text-sm underline"
                >
                  Return to Dashboard
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <h1 className="text-3xl font-bold mb-2">Payment Pending</h1>
              <p className="text-gray-600 mb-6">
                Your payment is being processed. We'll update you once it's confirmed.
                You can check the status in your dashboard.
              </p>
              <button
                onClick={handleReturn}
                className="w-full py-3 bg-yellow-400 hover:bg-yellow-500 text-white rounded-full text-lg font-semibold transition"
              >
                Return to Dashboard
              </button>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PaymentConfirmation;