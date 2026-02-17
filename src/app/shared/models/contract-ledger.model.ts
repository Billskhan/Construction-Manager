export interface ContractLedger {
  contractId: number;
  contractTotal: number;
  totalPlanned: number;
  totalPaid: number;
  totalOutstanding: number;
  completionPercentage: number;
}
