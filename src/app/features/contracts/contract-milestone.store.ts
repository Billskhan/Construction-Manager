import { Injectable, signal } from '@angular/core';
import { ContractMilestone } from '../../shared/models/contract-milestone.model';
import { ContractMilestoneService } from './contract-milestone.service';

@Injectable({ providedIn: 'root' })
export class ContractMilestoneStore {

  milestones = signal<ContractMilestone[]>([]);
  loading = signal(false);

  constructor(public service: ContractMilestoneService) {}

  async load(contractId: number) {
    this.loading.set(true);

    const res = await this.service.getByContract(contractId);
    this.milestones.set(res.values ?? []);

    this.loading.set(false);
  }

  async add(m: ContractMilestone) {
    await this.service.create(m);
    await this.load(m.contractId);
  }

  async remove(id: number, contractId: number) {
    await this.service.delete(id);
    await this.load(contractId);
  }

  async update(m: ContractMilestone) {
    await this.service.update(m);
    await this.load(m.contractId);
  }

  // 🔥 Critical Financial Validation
  totalPlanned(): number {
    return this.milestones()
      .reduce((sum, m) => sum + (m.plannedAmount || 0), 0);
  }

//   contractCompletion(): number {
//   const totalPlanned = this.totalPlanned();

//   const totalPaid = this.milestones().reduce((sum, m) => {
//     const paid = m['paidAmount'] ?? 0;
//     return sum + paid;
//   }, 0);

//   if (!totalPlanned) return 0;

//   return Number(((totalPaid / totalPlanned) * 100).toFixed(2));
// }

}
