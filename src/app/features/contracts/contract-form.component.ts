import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ContractStore } from './contract.store';
import { VendorService } from '../vendor/vendor.service';
import { AuthService } from '../../core/services/auth.service';
import { Contract } from '../../shared/models/contract.model';
import { ContractMilestoneStore } from './contract-milestone.store';
import { StageStore } from '../stages/stage.store';
import { ContractMilestone } from '../../shared/models/contract-milestone.model';
import { PaymentService } from '../payments/payments.service';
import { ContractMilestoneService } from './contract-milestone.service';

@Component({
  standalone: true,
  selector: 'app-contract-form',
  imports: [FormsModule],
  template: `
<h2>{{ isEditMode ? 'Edit Contract' : 'New Contract' }}</h2>

<form (ngSubmit)="save()">

  <!-- ================= CONTRACT SECTION ================= -->

  <label>
    Vendor
    <select [(ngModel)]="vendorId" name="vendor" required>
      <option [ngValue]="null">Select Vendor</option>
      @for (v of vendors; track v.id) {
        <option [ngValue]="v.id">
          {{ v.name }} ({{ v.vendorType }})
        </option>
      }
    </select>
  </label>

  <br><br>

  <label>
    Title
    <input type="text"
           [(ngModel)]="title"
           name="title"
           required />
  </label>

  <br><br>

  <label>
    Description
    <textarea [(ngModel)]="description"
              name="description"></textarea>
  </label>

  <br><br>

  <label>
    Total Amount
    <input type="number"
           [(ngModel)]="totalAmount"
           name="totalAmount"
           required />
  </label>

  <br><br>

  <label>
    Start Date
    <input type="date"
           [(ngModel)]="startDate"
           name="startDate" />
  </label>

  <br><br>

  <label>
    End Date
    <input type="date"
           [(ngModel)]="endDate"
           name="endDate" />
  </label>

  <hr>

  <!-- ================= MILESTONE SECTION ================= -->

  <h3>Milestones</h3>

  @if (!isEditMode) {
    <p>Save contract first to add milestones.</p>
  }

  @if (isEditMode) {

    <!-- ADD MILESTONE -->

    <div style="border:1px solid #ddd; padding:10px; margin-bottom:15px;">
      <h4>Add Milestone</h4>

      <label>
        Title
        <input [(ngModel)]="milestoneTitle"
               name="milestoneTitle" />
      </label>

      <br><br>

      <label>
        Stage (Optional)
        <select [(ngModel)]="milestoneStageId"
                name="milestoneStage">
          <option [ngValue]="null">None (Advance)</option>
          @for (s of stageStore.stages(); track s.id) {
            <option [ngValue]="s.id">{{ s.name }}</option>
          }
        </select>
      </label>

      <br><br>

      <label>
        Percentage
        <input type="number"
               [(ngModel)]="milestonePercentage"
               name="milestonePercentage"
               (input)="onPercentageChange()" />
      </label>

      <br><br>

      <label>
        Amount
        <input type="number"
               [(ngModel)]="milestoneAmount"
               name="milestoneAmount"
               (input)="onAmountChange()" />
      </label>

      <br><br>

      <label>
        Due Date
        <input type="date"
               [(ngModel)]="milestoneDueDate"
               name="milestoneDueDate" />
      </label>

      <br><br>

      <button type="button"
              (click)="addMilestone()">
        Add Milestone
      </button>
    </div>

    <!-- EXISTING MILESTONES -->

    <h4>Existing Milestones</h4>

    @for (m of milestoneStore.milestones(); track m.id) {

      <div style="border:1px solid #ccc; padding:12px; margin-bottom:12px;">

        <strong>{{ m.title }}</strong>

        <div>Planned: {{ m.plannedAmount }}</div>
        <div>Paid: {{ milestoneLedgers[m.id!]?.paidAmount || 0 }}</div>
        <div>
          Outstanding:
          {{ milestoneLedgers[m.id!]?.outstanding ?? m.plannedAmount }}
        </div>
        <div>Stage: {{ getStageName(m.stageId) }}</div>

        @if (milestoneLedgers[m.id!]?.outstanding === 0) {
          <div style="color:green;">Fully Paid</div>
        }

        <br>

        <button type="button"
                (click)="selectedMilestoneId = m.id!">
          Make Payment
        </button>

        <button type="button"
                (click)="milestoneStore.remove(m.id!, contractId!)">
          Delete
        </button>

        <!-- PAYMENT SECTION -->

        @if (selectedMilestoneId === m.id) {

          <div style="margin-top:10px; padding:10px; background:#f5f5f5;">

            <h5>Make Payment</h5>

            <label>
              Amount
              <input type="number"
                     [(ngModel)]="paymentAmount"
                     name="paymentAmount{{m.id}}">
            </label>

            <br><br>

            <label>
              Mode
              <select [(ngModel)]="paymentMode"
                      name="paymentMode{{m.id}}">
                <option>Cash</option>
                <option>Bank</option>
                <option>Online</option>
                <option>Cheque</option>
                <option>Credit</option>
                <option>Advance</option>
              </select>
            </label>

            <br><br>

            <label>
              Date
              <input type="date"
                     [(ngModel)]="paymentDate"
                     name="paymentDate{{m.id}}">
            </label>

            <br><br>

            <label>
              Remarks
              <input [(ngModel)]="paymentRemarks"
                     name="paymentRemarks{{m.id}}">
            </label>

            <br><br>

            <button type="button"
                    (click)="makeMilestonePayment(m.id!)">
              Confirm Payment
            </button>

            <button type="button"
                    (click)="selectedMilestoneId = null">
              Cancel
            </button>

          </div>
        }

      </div>
    }

    <hr>

    <strong>
      Total Planned:
      {{ milestoneStore.totalPlanned() }}
      / {{ totalAmount }}
    </strong>

  }

  <br><br>

  <button type="submit" [disabled]="!isValid()">
    {{ isEditMode ? 'Update Contract' : 'Create Contract' }}
  </button>

  <button type="button" (click)="cancel()">
    Cancel
  </button>

</form>
`
})
export class ContractFormComponent {

  projectId!: number;
  contractId: number | null = null;

  vendors: any[] = [];

  vendorId: number | null = null;
  title = '';
  description = '';
  totalAmount = 0;
  startDate = '';
  endDate = '';

  isEditMode = false;

  milestoneTitle = '';
  milestoneStageId: number | null = null;
  milestonePercentage: number | null = null;
  milestoneAmount = 0;
  milestoneDueDate = '';

  selectedMilestoneId: number | null = null;

  paymentAmount = 0;
  paymentMode: 'Cash' | 'Bank' | 'Online' | 'Cheque' | 'Credit' | 'Advance' = 'Cash';
  paymentDate = '';
  paymentRemarks = '';

  milestoneLedgers: Record<number, any> = {};

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private contractStore: ContractStore,
    public milestoneStore: ContractMilestoneStore,
    private milestoneService: ContractMilestoneService,
    public stageStore: StageStore,
    private vendorService: VendorService,
    private paymentService: PaymentService,
    private auth: AuthService
  ) {}

  async ngOnInit() {
    this.projectId = Number(
      this.route.parent?.snapshot.paramMap.get('id')
    );

    const idParam = this.route.snapshot.paramMap.get('contractId');

    if (idParam) {
      this.contractId = Number(idParam);
      this.isEditMode = true;

      await this.contractStore.load(this.projectId);
      const contract = this.contractStore.getById(this.contractId);

      if (contract) this.populate(contract);

      await this.milestoneStore.load(this.contractId);

      for (const m of this.milestoneStore.milestones()) {
        await this.loadMilestoneLedger(m.id!);
      }
    }

    this.vendors =
      await this.vendorService.getByProject(this.projectId);
  }

  populate(contract: Contract) {
    this.vendorId = contract.vendorId;
    this.title = contract.title;
    this.description = contract.description ?? '';
    this.totalAmount = contract.totalAmount;
    this.startDate = contract.startDate ?? '';
    this.endDate = contract.endDate ?? '';
  }

  isValid(): boolean {
    return !!this.vendorId && !!this.title.trim() && this.totalAmount > 0;
  }

  async save() {
    if (this.isEditMode) {
      const totalPlanned = this.milestoneStore.totalPlanned();
      if (totalPlanned !== this.totalAmount) {
        alert('Milestone total must equal contract total.');
        return;
      }
    }

    const contract: Contract = {
      id: this.contractId ?? undefined,
      projectId: this.projectId,
      vendorId: this.vendorId!,
      title: this.title.trim(),
      description: this.description?.trim(),
      totalAmount: this.totalAmount,
      startDate: this.startDate || undefined,
      endDate: this.endDate || undefined,
      createdBy: this.auth.user()?.id
    };

    this.isEditMode
      ? await this.contractStore.update(contract)
      : await this.contractStore.add(contract);

    this.router.navigate(['/projects', this.projectId, 'contracts']);
  }

  cancel() {
    this.router.navigate(['/projects', this.projectId, 'contracts']);
  }

  onPercentageChange() {
    if (!this.totalAmount) return;
    this.milestoneAmount = Number(
      ((this.totalAmount * (this.milestonePercentage || 0)) / 100).toFixed(2)
    );
  }

  onAmountChange() {
    if (!this.totalAmount) return;
    this.milestonePercentage = Number(
      ((this.milestoneAmount / this.totalAmount) * 100).toFixed(2)
    );
  }

  async addMilestone() {
    if (!this.contractId) return;

    const projectedTotal =
      this.milestoneStore.totalPlanned() + this.milestoneAmount;

    if (projectedTotal > this.totalAmount) {
      alert('Milestone total exceeds contract amount.');
      return;
    }

    const milestone: ContractMilestone = {
      contractId: this.contractId,
      stageId: this.milestoneStageId,
      title: this.milestoneTitle.trim(),
      percentage: this.milestonePercentage ?? undefined,
      plannedAmount: this.milestoneAmount,
      dueDate: this.milestoneDueDate || undefined
    };

    await this.milestoneStore.add(milestone);
    this.resetMilestoneForm();
  }

  resetMilestoneForm() {
    this.milestoneTitle = '';
    this.milestoneStageId = null;
    this.milestonePercentage = null;
    this.milestoneAmount = 0;
    this.milestoneDueDate = '';
  }

  getStageName(stageId: number | null | undefined): string {
    if (!stageId) return 'Advance';
    const stage = this.stageStore.stages().find(s => s.id === stageId);
    return stage?.name ?? 'Advance';
  }

  async makeMilestonePayment(milestoneId: number) {
    if (!this.paymentAmount || this.paymentAmount <= 0) return;

    await this.paymentService.create({
      milestoneId,
      amount: this.paymentAmount,
      paymentMode: this.paymentMode,
      paidAt: this.paymentDate || new Date().toISOString(),
      remarks: this.paymentRemarks,
      createdBy: this.auth.user()?.id
    });

    await this.loadMilestoneLedger(milestoneId);
    this.resetPaymentForm();
  }

  resetPaymentForm() {
    this.paymentAmount = 0;
    this.paymentMode = 'Cash';
    this.paymentDate = '';
    this.paymentRemarks = '';
    this.selectedMilestoneId = null;
  }

  async loadMilestoneLedger(milestoneId: number) {
    const ledger =
      await this.milestoneService.getMilestoneLedger(milestoneId);

    if (ledger) {
      this.milestoneLedgers[milestoneId] = ledger;
    }
  }
}
