import { Component, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ContractService } from './contract.service';
import { Contract } from '../../shared/models/contract.model';

@Component({
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="contract-detail">

      <h2>Contract Details</h2>

      @if (contract()) {

        <div class="card">
          <p><strong>Title:</strong> {{ contract()?.title }}</p>
          <p><strong>Total Amount:</strong> {{ contract()?.totalAmount }}</p>
          <p><strong>Start Date:</strong> {{ contract()?.startDate || '-' }}</p>
          <p><strong>End Date:</strong> {{ contract()?.endDate || '-' }}</p>
          <p><strong>Description:</strong> {{ contract()?.description || '-' }}</p>
        </div>

        <h3>Utilization</h3>

        <div class="card">

          <p><strong>Total:</strong> {{ utilization()?.totalAmount }}</p>

          <p><strong>Utilized:</strong> {{ utilization()?.utilized }}</p>

          <p>
            <strong>Remaining:</strong>
            <span [class.negative]="utilization()?.remaining < 0">
              {{ utilization()?.remaining }}
            </span>
          </p>

          <p>
            <strong>Utilization %:</strong>
            {{
              utilization()?.totalAmount > 0
                ? ((utilization()?.utilized / utilization()?.totalAmount) * 100).toFixed(2)
                : 0
            }}%
          </p>
@if (utilization()?.remaining < 0) {
  <p class="negative">
    ⚠ Contract Overrun Detected
  </p>
}
        </div>

        <button (click)="goBack()">Back</button>
<button (click)="edit()">Edit</button>
      }

    </div>
  `,
  styles: [`
    .contract-detail {
      max-width: 800px;
      margin: 30px auto;
    }

    .card {
      border: 1px solid #ddd;
      padding: 15px;
      border-radius: 8px;
      margin-bottom: 20px;
      background: #fafafa;
    }

    .negative {
      color: #c62828;
      font-weight: bold;
    }
  `]
})
export class ContractDetailComponent {

  projectId!: number;
  contractId!: number;

  contract = signal<Contract | null>(null);
  utilization = signal<any>(null);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private contractService: ContractService
  ) {}

  async ngOnInit() {

    this.projectId = Number(
      this.route.parent?.snapshot.paramMap.get('id')
    );

    this.contractId = Number(
      this.route.snapshot.paramMap.get('contractId')
    );

    const c = await this.contractService.getById(this.contractId);
    this.contract.set(c);

    const u = await this.contractService
      .getContractUtilization(this.contractId);

    this.utilization.set(u);
  }

  goBack() {
    this.router.navigate([
      '/projects',
      this.projectId
    ]);
  }
  edit() {
  this.router.navigate([
    '/projects',
    this.projectId,
    'contracts',
    this.contractId,
    'edit'
  ]);
}

}
