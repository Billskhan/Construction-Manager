export interface Payment {
  id?: number;

  transactionId?: number;   // 🔥 make optional
  milestoneId?: number;     // 🔥 make optional

  amount: number;

  paymentMode:
    | 'Cash'
    | 'Bank'
    | 'Online'
    | 'Cheque'
    | 'Credit'
    | 'Advance';

  paidAt: string;
  remarks?: string;

  createdBy?: number;
  createdAt?: string;
}
