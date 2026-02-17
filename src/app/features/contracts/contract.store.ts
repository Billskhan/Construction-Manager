import { Injectable, signal } from '@angular/core';
import { Contract } from '../../shared/models/contract.model';
import { ContractService } from './contract.service';

@Injectable({ providedIn: 'root' })
export class ContractStore {

  contracts = signal<Contract[]>([]);
  loading = signal(false);
  utilizationMap = signal<Record<number, any>>({});


  constructor(private service: ContractService) {}

async load(projectId: number) {

  this.loading.set(true);

  const res = await this.service.getByProject(projectId);
  const contracts = res.values ?? [];

  this.contracts.set(contracts);

  // 🔥 Build utilization map
  const map: Record<number, any> = {};

  for (const c of contracts) {

    if (!c.id) continue;

    const u = await this.service.getContractUtilization(c.id);

    map[c.id] = u;
  }

  this.utilizationMap.set(map);

  this.loading.set(false);
}


  async add(contract: Contract) {
    await this.service.create(contract);
    await this.load(contract.projectId);
  }

  async remove(id: number, projectId: number) {
    await this.service.delete(id);
    await this.load(projectId);
  }

  // ✅ Add update method
  async update(contract: Contract) {
    await this.service.update(contract);
    await this.load(contract.projectId);
  }

  // ✅ Add helper for edit mode
  getById(id: number): Contract | undefined {
    return this.contracts().find(c => c.id === id);
  }
  async getLedger(contractId: number) {
  return await this.service.getContractLedger(contractId);
}

}

