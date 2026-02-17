export type ContractStatus =
  | 'ACTIVE'
  | 'COMPLETED'
  | 'CANCELLED';

export interface Contract {
  id?: number;

  projectId: number;
  vendorId: number;

  title: string;
  description?: string;

  totalAmount: number;

  startDate?: string;
  endDate?: string;

  status?: ContractStatus;

  isActive?: boolean;

  createdBy?: number;
  createdAt?: string;
}
