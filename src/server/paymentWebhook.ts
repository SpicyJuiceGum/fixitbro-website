import { doc, getDoc, updateDoc, collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import { db } from './firebase';
import { validateWebhookSignature } from '@/services/PaymentService';

// Secret key for webhook verification
const WEBHOOK_SECRET = import.meta.env.VITE_XENDIT_WEBHOOK_SECRET || 'YOUR_WEBHOOK_SECRET';

interface WebhookEvent {
  id: string;
  event: string;
  data: {
    id: string;
    reference_id: string;
    status: 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'VOIDED' | 'EXPIRED';
    channel_code: string;
    amount: number;
    currency: string;
    charge_id: string;
    actions: {
      desktop_web_checkout_url?: string;
      mobile_web_checkout_url?: string;
    };
    created: string;
    updated: string;
  };
  created: string;
  business_id: string;
}

/**
 * Process payment webhook from Xendit
 * @param request The webhook request from Xendit
 * @returns Response with status code
 */
export const handlePaymentWebhook = async (request: any) => { // eslint-disable-line
  try {
    // Verify webhook signature
    const signature = request.headers['x-callback-token'] || request.headers['X-Callback-Token'];
    const requestBody = typeof request.body === 'string' ? request.body : JSON.stringify(request.body);
    
    if (!signature || !validateWebhookSignature(signature, requestBody, WEBHOOK_SECRET)) {
      console.error('Invalid webhook signature');
      return { status: 403, body: { error: 'Invalid signature' } };
    }
    
    const payload = request.body as WebhookEvent;
    console.log('Payment webhook received:', payload.event, 'for payment ID:', payload.data?.id);
    
    // Check if this is a payment status update
    if (payload?.data?.reference_id) {
      const externalID = payload.data.reference_id;
      
      // Find the payment in Firebase by externalID
      const paymentsRef = collection(db, 'payments');
      const paymentQuery = query(paymentsRef, where('externalID', '==', externalID));
      const paymentDocs = await getDocs(paymentQuery);
      
      if (paymentDocs.empty) {
        console.error('Payment not found for reference ID:', externalID);
        return { status: 404, body: { error: 'Payment not found' } };
      }
      
      // Update payment status in Firebase
      const paymentDoc = paymentDocs.docs[0];
      const payment = { id: paymentDoc.id, ...paymentDoc.data() } as any; // eslint-disable-line
      
      const status = payload.data.status;
      const newStatus = status === 'SUCCEEDED' ? 'paid' : 
                      status === 'FAILED' ? 'failed' :
                      status === 'VOIDED' ? 'canceled' :
                      status === 'EXPIRED' ? 'expired' : 'pending';
      
      await updateDoc(doc(db, 'payments', payment.id), {
        status: newStatus,
        updatedAt: new Date().toISOString(),
        webhookData: payload,
        xenditStatus: status
      });

      // Update corresponding transaction document
      const transactionsRef = collection(db, 'transactions');
      const txQuery = query(transactionsRef, where('externalID', '==', externalID));
      const txDocs = await getDocs(txQuery);
      if (!txDocs.empty) {
        // update existing
        const txDoc = txDocs.docs[0];
        await updateDoc(doc(db, 'transactions', txDoc.id), {
          status: newStatus,
          updatedAt: new Date().toISOString(),
        });
      } else {
        // create fallback transaction (shouldn't normally happen)
        await addDoc(transactionsRef, {
          paymentId: payment.id,
          externalID,
          bookingId: payment.bookingId || null,
          userId: payment.userId || null,
          amount: payload.data.amount,
          serviceType: payment.serviceType || '',
          status: newStatus,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }
      
      console.log(`Payment ${payment.id} status updated to ${newStatus}`);
      
      // If payment was successful, update worker's total earnings and confirm the booking
      if (status === 'SUCCEEDED') {
        // Update worker's total earnings
        if (payment.workerId) {
          const workerRef = doc(db, 'workers', payment.workerId);
          const workerDoc = await getDoc(workerRef);
          
          if (workerDoc.exists()) {
            const currentEarnings = workerDoc.data().totalEarnings || 0;
            const paymentAmount = payload.data.amount || 0;
            
            await updateDoc(workerRef, {
              totalEarnings: currentEarnings + paymentAmount,
              updatedAt: new Date().toISOString()
            });
            console.log(`Updated total earnings for worker ${payment.workerId}. New total: ${currentEarnings + paymentAmount}`);
          }
        }
        
        // Process booking confirmation if there's a booking ID
        if (payment.bookingId) {
          try {
            // Update the service request
            const serviceRequestRef = doc(db, 'serviceRequests', payment.bookingId);
            const serviceRequestDoc = await getDoc(serviceRequestRef);
            
            if (!serviceRequestDoc.exists()) {
              console.error('Service request not found for ID:', payment.bookingId);
              return { status: 404, body: { error: 'Service request not found' } };
            }
            
            const serviceRequest = serviceRequestDoc.data();
            
            // Update the service request status for client view
            await updateDoc(serviceRequestRef, {
              status: 'in-progress',
              paymentStatus: 'paid',
              updatedAt: new Date().toISOString(),
            });
            
            console.log('Booking confirmed for ID:', payment.bookingId);
            
            // Check if a job already exists for this booking
            const jobsRef = collection(db, 'jobs');
            const jobQuery = query(jobsRef, where('serviceRequestId', '==', payment.bookingId));
            const jobDocs = await getDocs(jobQuery);
            
            if (jobDocs.empty) {
              // Create a new job for the worker
              await addDoc(jobsRef, {
                clientId: serviceRequest.clientId,
                workerId: serviceRequest.workerId,
                serviceType: serviceRequest.serviceType,
                description: `Service request for ${serviceRequest.serviceType}`,
                address: serviceRequest.address,
                scheduledDate: serviceRequest.scheduledDate,
                status: 'CONFIRMED',
                clientName: serviceRequest.clientName || 'Client',
                clientPhone: serviceRequest.emergencyContact || '',
                clientEmail: serviceRequest.clientEmail || '',
                serviceRequestId: payment.bookingId,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              });
              console.log('New job created for booking:', payment.bookingId);
            } else {
              // Update existing job status if needed
              const jobDoc = jobDocs.docs[0];
              await updateDoc(doc(db, 'jobs', jobDoc.id), {
                status: 'CONFIRMED',
                updatedAt: new Date().toISOString()
              });
              console.log('Existing job updated for booking:', payment.bookingId);
            }
          } catch (error) {
            console.error('Error processing booking confirmation:', error);
          }
        }
      } else if ((status === 'FAILED' || status === 'EXPIRED') && payment.bookingId) {
        try {
          await updateDoc(doc(db, 'serviceRequests', payment.bookingId), {
            paymentStatus: status.toLowerCase(),
            updatedAt: new Date().toISOString(),
          });
          console.log(`Booking ${payment.bookingId} payment marked as ${status.toLowerCase()}`);
        } catch (error) {
          console.error('Error updating failed/expired booking:', error);
        }
      }
      
      return { status: 200, body: { success: true, status: newStatus } };
    }
    
    // Return success even if we don't process this specific event type
    return { status: 200, body: { success: true, note: 'Event type not processed' } };
    
  } catch (error: any) { // eslint-disable-line
    console.error('Error processing payment webhook:', error);
    return { status: 500, body: { error: 'Internal server error', message: error.message } };
  }
};