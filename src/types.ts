export interface Transaction {
  id: string;
  amount: number;
  status: 'success' | 'failed' | 'refunded' | 'pending' | 'paid';
  type: 'booking' | 'withdrawal' | 'refund' | 'payout';
  date: string;
  description: string;
  userId: string;
  userName: string;
  platformFee: number;
}
