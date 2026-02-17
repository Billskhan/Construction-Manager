export type PaymentMode =
  | 'Cash'
  | 'Bank'
  | 'Online'
  | 'Cheque'
  | 'Credit'
  | 'Advance';

export type EntryType = 'Service' | 'Material';

export type AckStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'REJECTED';

export interface Transaction {
  id?: number;

  projectId: number;
  stageId: number;
  subStageId: number;
  vendorId: number;
  contractId?: number;

  date: string;

  entryType: EntryType;

  receiptNo?: string;

  paymentMode: PaymentMode;

  totalAmount: number;
  creditAmount: number;

  comments?: string;

  createdBy?: number;
  createdAt?: string;

  ackStatus?: AckStatus;
}