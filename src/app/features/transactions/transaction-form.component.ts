import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TransactionStore } from './transaction.store';
import { AuthService } from '../../core/services/auth.service';
import { TransactionItem } from '../../shared/models/transaction-item.model';
import { VendorService } from '../vendor/vendor.service';
import { StageStore } from '../stages/stage.store';
import { PaymentMode, EntryType }  from '../../shared/models/transaction.model';
import { ContractStore } from '../contracts/contract.store';
import { SubStageStore } from '../substages/substage.store';
import { DEFAULT_VENDOR_TYPE } from '../../shared/models/vendor.model';
import { detectVendorType } from '../../shared/utils/vendor-type-detector';

@Component({
  standalone: true,
  selector: 'app-transaction-form',
  imports: [FormsModule],
  template: `
    <h2 class="page-title">Add Transaction</h2>

<form (ngSubmit)="save()" class="tx-container">

  <!-- ================= HEADER ================= -->
  <div class="card">

    <h3>Transaction Details</h3>

    <div class="grid">

      <!-- <div>
        <label>Vendor</label>
        <select [(ngModel)]="vendorId" name="vendor" required>
          <option [ngValue]="null">Select Vendor</option>
          @for (v of vendors; track v.id) {
            <option [ngValue]="v.id">
              {{ v.name }}
            </option>
          }
        </select>
      </div>

      
        <div>-->
  <label>Vendor</label>

  <input
    type="text"
    list="vendorsList"
    [(ngModel)]="vendorInput"
    name="vendor"
    required
    placeholder="Select or type vendor name"
  />

  <datalist id="vendorsList">
    @for (v of vendors; track v.id) {
      <option [value]="v.name"></option>
    }
  </datalist>
</div>
<div>
        <label>Date</label>
        <input type="date" [(ngModel)]="date" name="date" required />
      </div>

      <div>
        <label>Stage</label>
        <select [(ngModel)]="stageId" name="stage" (change)="onStageChange()" required>
          <option [ngValue]="null">Select Stage</option>
          @for (s of stageStore.stages(); track s.id) {
            <option [ngValue]="s.id">{{ s.name }}</option>
          }
        </select>
      </div>
      <div>
  <label>SubStage</label>
  <select
    [(ngModel)]="subStageId"
    name="subStage"
    [disabled]="!stageId"
    required>

    <option [ngValue]="null">Select SubStage</option>

    @for (s of subStageStore.substages(); track s.id) {
      <option [ngValue]="s.id">
        {{ s.name }}
      </option>
    }

  </select>
  <div class="warning-card">
  ⚠ Transaction exceeds contract remaining amount
</div>
</div>

      <div>
        <label>Contract</label>
        <select
          [(ngModel)]="contractId"
          name="contractId"
          (change)="onContractChange()">
          <option [ngValue]="null">No Contract</option>
          @for (c of contractStore.contracts(); track c.id) {
            <option [ngValue]="c.id">{{ c.title }}</option>
          }
        </select>
      </div>

      <div>
        <label>Entry Type</label>
        <select [(ngModel)]="entryType" name="entryType">
          @for (e of entryTypes; track e) {
            <option [value]="e">{{ e }}</option>
          }
        </select>
      </div>

      <div>
        <label>Payment Mode</label>
        <select [(ngModel)]="paymentMode" name="paymentMode">
          @for (p of paymentModes; track p) {
            <option [value]="p">{{ p }}</option>
          }
        </select>
      </div>

      <div>
        <label>Receipt No</label>
        <input [(ngModel)]="receiptNo" name="receiptNo" />
      </div>

      <div>
        <label>Comments</label>
        <input [(ngModel)]="comments" name="comments" />
      </div>

    </div>
  <!-- </div> -->

  <!-- ================= CONTRACT SUMMARY ================= -->
  @if (selectedContractUtilization) {
    <div class="card financial-card">

      <div class="financial-row">
        <span>Total</span>
        <strong>{{ selectedContractUtilization.totalAmount }}</strong>
      </div>

      <div class="financial-row">
        <span>Utilized</span>
        <strong>{{ selectedContractUtilization.utilized }}</strong>
      </div>

      <div class="financial-row">
        <span>Remaining</span>
        <strong
          [class.negative]="
            selectedContractUtilization.remaining < 0
          ">
          {{ selectedContractUtilization.remaining }}
        </strong>
      </div>

@if (
  selectedContractUtilization &&
  totalAmount > selectedContractUtilization.remaining
) {
  <div class="warning-card">
    ⚠ Transaction exceeds contract remaining amount
  </div>
}


    </div>
  }

  <!-- ================= LINE ITEMS ================= -->
  <div class="card">

    <div class="items-header">
      <h3>Line Items</h3>
      <button type="button" (click)="addItem()">+ Add Item</button>
    </div>

    <table class="items-table">
      <thead>
        <tr>
          <th>Item</th>
          <th>Qty</th>
          <th>Rate</th>
          <th>Amount</th>
          <th></th>
        </tr>
      </thead>

      <tbody>
        @for (i of items; track $index) {
          <tr>
            <td>
              <input [(ngModel)]="i.itemName" name="item{{$index}}" />
            </td>

            <td>
              <input type="number"
                [(ngModel)]="i.quantity"
                name="qty{{$index}}"
                (input)="recalculateItem(i)" />
            </td>

            <td>
              <input type="number"
                [(ngModel)]="i.rate"
                name="rate{{$index}}"
                (input)="recalculateItem(i)" />
            </td>

            <td class="amount-cell">
              {{ i.amount }}
            </td>

            <td>
              <button type="button"
                class="remove-btn"
                (click)="removeItem($index)">
                ✕
              </button>
            </td>
          </tr>
        }
      </tbody>
    </table>

  </div>

  <!-- ================= TOTALS ================= -->
  <div class="card total-card">

    <div class="total-row">
      <span>Total Amount</span>
      <strong class="total-amount">
        PKR {{ totalAmount }}
      </strong>
    </div>

  </div>

  <!-- ================= ACTIONS ================= -->
  <div class="actions">
    <button
      type="submit"
      [disabled]="!isValid()"
      class="primary-btn">
      Save Transaction
    </button>
  </div>

</form>

  `,
  styles: [`

.page-title {
  margin-bottom: 20px;
}

.tx-container {
  max-width: 1100px;
  margin: auto;
}

.card {
  background: white;
  padding: 20px;
  margin-bottom: 20px;
  border-radius: 8px;
  box-shadow: 0 3px 12px rgba(0,0,0,0.05);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 15px;
}

label {
  font-size: 13px;
  font-weight: 500;
}

input, select {
  width: 100%;
  padding: 6px;
  margin-top: 4px;
}

.items-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.items-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
}

.items-table th {
  text-align: left;
  font-size: 13px;
  border-bottom: 1px solid #ddd;
  padding-bottom: 8px;
}

.items-table td {
  padding: 8px 4px;
  border-bottom: 1px solid #eee;
}

.amount-cell {
  font-weight: 600;
}

.remove-btn {
  background: none;
  border: none;
  color: #c62828;
  cursor: pointer;
}

.total-card {
  font-size: 18px;
}

.total-row {
  display: flex;
  justify-content: space-between;
}

.total-amount {
  font-size: 20px;
}

.financial-card {
  background: #f9fbff;
}

.financial-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.negative {
  color: #c62828;
}

.warning {
  color: #c62828;
  margin-top: 10px;
  font-weight: 500;
}

.actions {
  text-align: right;
}

.primary-btn {
  padding: 10px 18px;
  background: #1976d2;
  border: none;
  color: white;
  border-radius: 4px;
  cursor: pointer;
}

.primary-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}
.warning-card {
  background: #ffecec;
  border-left: 4px solid #c62828;
  padding: 10px;
  margin-top: 10px;
}

`]

})
export class TransactionFormComponent {

  projectId!: number;
  date = '';
  creditAmount = 0;
  totalAmount = 0;
  items: TransactionItem[] = [];
  //contracts: any[] = [];
  contractId: number | null = null;


  entryTypes: EntryType[] = ['Service', 'Material'];
entryType: EntryType = 'Material';

// 🔹 Payment Mode
paymentModes: PaymentMode[] = [
  'Cash',
  'Bank',
  'Online',
  'Cheque',
  'Credit',
  'Advance'
];
paymentMode: PaymentMode = 'Cash';

 //stages = PROJECT_STAGES;
  stageId: number | null = null;
  vendorInput = '';
  vendorId: number | null = null;
  vendors: any[] = [];





  // entryTypes: ('Service' | 'Material')[] = ['Service', 'Material'];
  // entryType: 'Service' | 'Material' = 'Material';

  selectedStageBudget = 0;
  selectedStageActual = 0;
  remainingBudget = 0;
  remainingAfterEntry = 0;
  selectedContractUtilization: any = null;
  subStageId: number | null = null;




  constructor(
    private store: TransactionStore,
    public stageStore: StageStore,
    private vendorService: VendorService,
    private auth: AuthService,
    private route: ActivatedRoute,
    private router: Router,
     public contractStore: ContractStore,
     public subStageStore: SubStageStore,
    //private projectStore: ProjectStore
  ) {
    //const routeProjectId = this.route.snapshot.paramMap.get('id')
      //?? this.route.parent?.snapshot.paramMap.get('id');
    //this.projectId = Number(routeProjectId);
  }
// paymentModes = [
//   'Cash',
//   'Bank',
//   'Online',
//   'Cheque',
//   'Credit',
//   'Advance'
// ];

//paymentMode: string = 'Cash';
receiptNo = '';
comments = '';

removeItem(index: number) {
  this.items.splice(index, 1);
  this.recalculateTotal();
}
addItem() {
  this.items.push({
    category: '',
    subCategory: '',
    itemName: '',
    quantity: 1,
    unit: '',
    rate: 0,
    amount: 0,
  });
}
// async ngOnInit() {
//   const pid = this.projectStore.projectId()!;
//   this.vendors = await this.vendorService.getAll();
//    await this.stageStore.load(this.projectId);
//    console.log('TX FORM projectId (STORE):', pid);
//   //this.vendors = await this.vendorService.getByProject(projectId);
// }
async ngOnInit() {
  
  this.projectId = Number(
    this.route.parent?.snapshot.paramMap.get('id')
  );
  //console.log('ProjectId:', this.projectId);
  //console.log('TX FORM projectId (ROUTE):', this.projectId);
await this.contractStore.load(this.projectId);
//this.contracts = this.contractStore.contracts();

  this.vendors = await this.vendorService.getByProject(this.projectId);
  await this.stageStore.load(this.projectId);
}
  recalculateItem(item: TransactionItem) {
    item.amount = (item.quantity || 0) * (item.rate || 0);
    this.recalculateTotal();
  }

recalculateTotal() {
  this.totalAmount = this.items.reduce(
    (sum, i) => sum + (i.amount || 0),
    0
  );

  this.updateStageFinancials();
}

  // isValid(): boolean {
  //   return (
  //       !!this.date &&
  //       !!this.stageId &&
  //       !!this.vendorId &&
  //       this.items.length > 0 &&
  //       this.totalAmount > 0
  //   );
  // }

isValid(): boolean {
  return (
    !!this.date &&
    !!this.stageId &&
    !!this.subStageId &&
    !!this.vendorInput?.trim() &&
    this.items.length > 0 &&
    this.items.every(i =>
      i.itemName?.trim() &&
      i.quantity > 0 &&
      i.rate > 0
    ) &&
    this.totalAmount > 0 &&
    this.creditAmount <= this.totalAmount &&
        (
      !this.selectedContractUtilization ||
      this.totalAmount <= this.selectedContractUtilization.remaining
    )
  );
}

async save() {

  const normalizedVendorName =
    this.vendorInput.trim().toLowerCase();

  if (!normalizedVendorName) return;

  // 🔍 Try to match existing vendor
  const matchedVendor = this.vendors.find(
    v => v.name.toLowerCase().trim() ===
         normalizedVendorName
  );

  let finalVendorId: number;

  if (matchedVendor) {
    finalVendorId = matchedVendor.id;
  } else {

finalVendorId = await this.vendorService.create({
  name: normalizedVendorName,
  vendorType: detectVendorType(
    this.entryType,
    this.items
  ),
  isPublic: 0,
  createdBy: this.auth.user()?.id
});


    await this.vendorService.attachToProject(
      this.projectId,
      finalVendorId
    );

    this.vendors =
      await this.vendorService.getByProject(this.projectId);
  }
this.vendorId = finalVendorId;
  await this.store.add(
    {
      projectId: this.projectId,
      stageId: this.stageId!,
      subStageId: this.subStageId!,
      vendorId: finalVendorId,
      contractId: this.contractId ?? undefined,
      date: this.date,
      entryType: this.entryType,
      receiptNo: this.receiptNo,
      paymentMode: this.paymentMode,
      totalAmount: this.totalAmount,
      creditAmount: this.creditAmount,
      comments: this.comments,
      createdBy: this.auth.user()?.id,
      ackStatus: 'PENDING'
    },
    this.items
  );

  this.router.navigateByUrl(
    `/projects/${this.projectId}/transactions`
  );
}





updateStageFinancials() {
  const stage = this.stageStore.stages()
    .find(s => s.id === this.stageId);

  if (!stage) return;

  this.selectedStageBudget = stage.budget || 0;
  this.selectedStageActual = stage.actual || 0;

  this.remainingBudget =
    this.selectedStageBudget - this.selectedStageActual;

  this.remainingAfterEntry =
    this.remainingBudget - this.totalAmount;
}

async onContractChange() {

  if (!this.contractId) {
    this.selectedContractUtilization = null;
    return;
  }

  const map = this.contractStore.utilizationMap();
  this.selectedContractUtilization =
    map[this.contractId] ?? null;
}
async onStageChange() {
  if (!this.stageId) {
    this.subStageStore.clear();
    this.subStageId = null;
    return;
  }

  await this.subStageStore.load(this.stageId);
}

}
