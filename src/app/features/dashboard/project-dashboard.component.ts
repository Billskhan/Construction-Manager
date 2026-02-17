import { Component, computed, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProjectDashboardStore } from './project-dashboard.store';
import { TransactionStore } from '../transactions/transaction.store';
import { StageStore } from '../stages/stage.store';
import { AuthService } from '../../core/services/auth.service';
import { ProjectService } from '../projects/project.service';
import { ProjectStore } from '../projects/project.store';
import { Project } from '../../shared/models/project.model';
import { ContractStore } from '../contracts/contract.store';

@Component({
  standalone: true,
  selector: 'app-project-dashboard',
  imports: [CommonModule,  RouterModule],
  template: `
    <div class="dashboard-wrapper">

  <h2>
    {{ projectName() ? projectName() + ' Dashboard' : 'Project Dashboard' }}
  </h2>

  <!-- PROJECT DETAILS -->
  <div class="project-card" *ngIf="project() as p">
    <div><strong>Location:</strong> {{ p.location || '—' }}</div>
    <div><strong>Start Date:</strong> {{ p.startDate || '—' }}</div>
    <div><strong>Manager:</strong> {{ p.projectManager || '—' }}</div>
    <div><strong>Plot Size:</strong> {{ p.plotSize || '—' }}</div>
  </div>

  <!-- KPI SECTION -->
  <div class="kpi-grid">
    <div class="kpi-card">
      <span>Total Budget</span>
      <h3>{{ dashboard.totalBudget() }}</h3>
    </div>

    <div class="kpi-card">
      <span>Total Spent</span>
      <h3>{{ dashboard.totalSpent() }}</h3>
    </div>

    <div class="kpi-card">
      <span>Outstanding Credit</span>
      <h3>{{ dashboard.totalCredit() }}</h3>
    </div>

    <div class="kpi-card">
      <span>Budget Utilization</span>
      <h3>{{ dashboard.budgetUtilization() }}%</h3>
    </div>
  </div>

  <!-- STAGE SUMMARY -->
  <h3>Stage Summary</h3>
  <table class="stage-table">
    <tr>
      <th>Stage</th>
      <th>Budget</th>
      <th>Actual</th>
      <th>Variance</th>
    </tr>

    @for (s of dashboard.stageCostSummary(); track s.stageId) {
      <tr>
        <td>{{ s.stage }}</td>
        <td>{{ s.budget }}</td>
        <td>{{ s.actual }}</td>
        <td [class.negative]="s.variance < 0">
          {{ s.variance }}
        </td>
      </tr>
    }
  </table>

  <!-- TOP VENDORS -->
  <h3>Top Vendors (By Spend)</h3>
  <ul class="vendor-summary">
    @for (v of dashboard.topVendors(); track v.vendorId) {
      <li>
        Vendor ID: {{ v.vendorId }}
        <span>PKR {{ v.total }}</span>
      </li>
    }
  </ul>

  <!-- RECENT TX -->
  <h3>Recent Transactions</h3>
  <ul>
    @for (t of dashboard.recentTransactions(); track t.id) {
      <li>{{ t.date }} — {{ t.totalAmount }}</li>
    }
  </ul>

  <!-- ACTIONS -->
  @if (auth.isManager()) {
    <div class="actions">
      <button (click)="addTx()">+ Add Transaction</button>
      <button (click)="viewReports()">📊 Reports</button>
    </div>
  }

<hr />

<h3>Contracts</h3>

<button (click)="goToAddContract()">
  + Add Contract
</button>

@if (contractStore.contracts().length === 0) {
  <p>No contracts added yet.</p>
}
@for (c of contractStore.contracts(); track c.id) {

  <div class="contract-card">

    <div class="contract-header">
      <a
        [routerLink]="[
          '/projects',
          projectId,
          'contracts',
          c.id
        ]">
        <strong>{{ c.title }}</strong>
      </a>

      <span class="contract-amount">
        PKR {{ c.totalAmount }}
      </span>
    </div>

    @if (contractStore.utilizationMap()[c.id!]) {

      <div class="contract-financial">

        <div>
          Utilized:
          {{ contractStore.utilizationMap()[c.id!].utilized }}
        </div>

        <div>
          Remaining:
          <span
            [class.negative]="
              contractStore.utilizationMap()[c.id!].remaining < 0
            ">
            {{ contractStore.utilizationMap()[c.id!].remaining }}
          </span>
        </div>

      </div>

    }

  </div>

}

@for (c of contractStore.contracts(); track c.id) {
  <div class="contract-card">

    <div class="contract-header">
      <a
        [routerLink]="[
          '/projects',
          projectId,
          'contracts',
          c.id
        ]"
      >
        <strong>{{ c.title }}</strong>
      </a>

      <span class="contract-amount">
        PKR {{ c.totalAmount }}
      </span>
    </div>

    <div class="contract-meta">
      <span>Start: {{ c.startDate || '-' }}</span>
      <span>End: {{ c.endDate || '-' }}</span>
    </div>

    <div class="contract-actions">
      <button
        (click)="editContract(c.id!)">
        Edit
      </button>

      <button
        (click)="deleteContract(c.id!)">
        Delete
      </button>
    </div>

  </div>
}




</div>
  `,styles: [`
.dashboard-wrapper {
  max-width: 1100px;
  margin: 30px auto;
}

.project-card {
  padding: 15px;
  background: #f7f9fc;
  border-radius: 8px;
  margin-bottom: 25px;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 30px;
}

.kpi-card {
  background: white;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
}

.kpi-card span {
  font-size: 13px;
  color: #666;
}

.kpi-card h3 {
  margin-top: 10px;
}

.stage-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 25px;
}

.stage-table th, .stage-table td {
  border: 1px solid #ddd;
  padding: 8px;
}

.stage-table th {
  background: #f1f1f1;
}

.negative {
  color: #c62828;
}

.vendor-summary {
  list-style: none;
  padding: 0;
  margin-bottom: 25px;
}

.vendor-summary li {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
}

.actions {
  margin-top: 20px;
}
.contract-card {
  border: 1px solid #ddd;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 12px;
  background: #fafafa;
}

.contract-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.contract-meta {
  font-size: 13px;
  color: #666;
  margin-top: 6px;
  display: flex;
  gap: 20px;
}

.contract-actions {
  margin-top: 10px;
  display: flex;
  gap: 10px;
}

`]

})
export class ProjectDashboardComponent implements OnInit {
  projectId!: number;
  isManager = false;
  //projectName = signal('');
  project = signal<Project | null>(null);
  projectName = computed(() => this.project()?.name ?? '');












  
  constructor(
    public dashboard: ProjectDashboardStore,
    private txStore: TransactionStore,
    private stageStore: StageStore,
    private route: ActivatedRoute,
    private router: Router,
    public auth: AuthService,
    public projectstore: ProjectStore,
    private projectService: ProjectService,
    public contractStore: ContractStore,
    
  ) {}

async ngOnInit() {

  const id = this.route.snapshot.paramMap.get('id');

  if (!id) {
    console.error('Project ID missing from route');
    return;
  }

  this.projectId = Number(id);
  if (isNaN(this.projectId)) {
    console.error('Invalid Project ID');
    return;
  }
await this.contractStore.load(this.projectId);
  this.isManager = this.auth.isManager();

  await this.stageStore.load(this.projectId);
  await this.txStore.load(this.projectId);

  const p = await this.projectService.getById(this.projectId);
  this.project.set(p);
}


goToAddContract() {
  this.router.navigate([
    '/projects',
    this.projectId,
    'contracts',
    'new'
  ]);
}
async deleteContract(id: number) {
  await this.contractStore.remove(id, this.projectId);
}


  addTx() {
    this.router.navigateByUrl(`/projects/${this.projectId}/transactions/add`);
  }

  viewReports() {
    this.router.navigateByUrl(`/projects/${this.projectId}/reports`);
  }

  editContract(id: number) {
  this.router.navigate([
    '/projects',
    this.projectId,
    'contracts',
    id,
    'edit'
  ]);
}

}
