export interface Payment {
    id: string;
    amount: number;
    status: 'success' | 'failed' | 'refunded' | 'pending' | 'paid';
    type: 'booking' | 'withdrawal' | 'refund' | 'payout';
    date: string;
    description: string;
    userId: string;
    userName: string;
    platformFee: number;
    workerId: string; // Added workerId to payment type
    createdAt?: string;
    updatedAt?: string;
}
