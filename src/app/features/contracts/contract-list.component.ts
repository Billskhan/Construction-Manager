import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ContractStore } from './contract.store';

@Component({
  standalone: true,
  selector: 'app-contract-list',
  template: `
    <h2>Contracts</h2>

    <button (click)="goToNew()">+ Add Contract</button>

    @if (contractStore.loading()) {
      <p>Loading...</p>
    }

    @if (!contractStore.loading() && contractStore.contracts().length === 0) {
      <p>No contracts found.</p>
    }

    @for (c of contractStore.contracts(); track c.id) {
      <div style="border:1px solid #ccc; padding:8px; margin-bottom:8px;">
        <strong>{{ c.title }}</strong>
        <div>Total: {{ c.totalAmount }}</div>
        <div>Start: {{ c.startDate || '-' }}</div>
        <div>End: {{ c.endDate || '-' }}</div>

        <button (click)="edit(c.id!)">Edit</button>
        <button (click)="delete(c.id!)">Delete</button>
      </div>
    }
  `
})
export class ContractListComponent {

  projectId!: number;

  constructor(
    public contractStore: ContractStore,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  async ngOnInit() {
    this.projectId = Number(
      this.route.parent?.snapshot.paramMap.get('id')
    );

    await this.contractStore.load(this.projectId);
  }

  goToNew() {
    this.router.navigate([
      '/projects',
      this.projectId,
      'contracts',
      'new'
    ]);
  }

  edit(contractId: number) {
    this.router.navigate([
      '/projects',
      this.projectId,
      'contracts',
      contractId
    ]);
  }

  async delete(contractId: number) {
    await this.contractStore.remove(contractId, this.projectId);
  }
}
