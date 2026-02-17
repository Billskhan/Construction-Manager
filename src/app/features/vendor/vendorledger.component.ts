import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PaymentService } from '../payments/payments.service';

@Component({
  standalone: true,
  selector: 'app-vendor-ledger',
  template: `
    <h2>Vendor Ledger</h2>

    @if (ledger) {
      <p><strong>Total Purchased:</strong> {{ ledger.totalPurchased }}</p>
      <p><strong>Total Paid:</strong> {{ ledger.totalPaid }}</p>
      <p><strong>Total Outstanding:</strong> {{ ledger.totalOutstanding }}</p>
    }
  `
})
export class VendorLedgerComponent {

  projectId!: number;
  vendorId!: number;

  ledger: any;

  constructor(
    private route: ActivatedRoute,
    private paymentService: PaymentService
  ) {}

  async ngOnInit() {

    this.projectId = Number(
      this.route.snapshot.paramMap.get('projectId')
    );

    this.vendorId = Number(
      this.route.snapshot.paramMap.get('vendorId')
    );

    await this.loadLedger();
  }

  async loadLedger() {
    this.ledger = await this.paymentService
      .getVendorLedger(this.projectId, this.vendorId);
  }
}
