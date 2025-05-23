import { doc, getDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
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
      
      console.log(`Payment ${payment.id} status updated to ${newStatus}`);
      
      // If payment was successful, confirm the booking
      if (status === 'SUCCEEDED' && payment.bookingId) {
        await updateDoc(doc(db, 'serviceRequests', payment.bookingId), {
          status: 'confirmed',
          paymentStatus: 'paid',
          updatedAt: new Date().toISOString(),
        });
        console.log('Booking confirmed for ID:', payment.bookingId);
        
        // Send notification to worker (could be implemented here or through a Cloud Function)
        // This is a placeholder for any additional actions on successful payment
      } else if ((status === 'FAILED' || status === 'EXPIRED') && payment.bookingId) {
        await updateDoc(doc(db, 'serviceRequests', payment.bookingId), {
          paymentStatus: status.toLowerCase(),
          updatedAt: new Date().toISOString(),
        });
        console.log(`Booking ${payment.bookingId} payment marked as ${status.toLowerCase()}`);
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