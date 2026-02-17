export interface ContractMilestone {
  id?: number;

  contractId: number;

  stageId?: number | null;

  title: string;

  percentage?: number;

  plannedAmount: number;

  dueDate?: string;

  isCompleted?: boolean;
}

