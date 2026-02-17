import { Injectable } from "@angular/core";
import { SQLiteService } from "../../core/services/sqlite.service";
import { Payment } from "../../shared/models/payment.model";
import { ContractMilestoneService } from "../contracts/contract-milestone.service";

@Injectable({ providedIn: 'root' })
export class PaymentService {

  constructor(
    private sqlite: SQLiteService,
    private milestoneService: ContractMilestoneService
    ) {}

async validatePayment(transactionId: number, amount: number) {

  const ledger = await this.getTransactionLedger(transactionId);

  if (!ledger) {
    throw new Error('Transaction not found');
  }

  if (amount > ledger.outstanding) {
    throw new Error('Cannot overpay transaction');
  }
}


  async create(payment: Payment) {

        if (!payment.transactionId && !payment.milestoneId) {
            throw new Error(
                'Payment must reference either transaction or milestone.'
            );
        }

      // 🔥 VALIDATE BEFORE INSERTING
        if (payment.transactionId) {
        await this.validatePayment(
            payment.transactionId,
            payment.amount
        );
        }

        if (payment.milestoneId) {
        await this.validateMilestonePayment(
            payment.milestoneId,
            payment.amount
        );
        }


    await this.sqlite.run(
      `
        INSERT INTO payments
        (transactionId, milestoneId, amount, paymentMode, paidAt, remarks, createdBy, createdAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
        [
        payment.transactionId ?? null,
        payment.milestoneId ?? null,
        payment.amount,
        payment.paymentMode,
        payment.paidAt,
        payment.remarks ?? null,
        payment.createdBy ?? null,
        new Date().toISOString()
        ]

    );
  }

  async getByTransaction(transactionId: number) {
    return await this.sqlite.query(
      `
      SELECT *
      FROM payments
      WHERE transactionId = ?
      ORDER BY paidAt
      `,
      [transactionId]
    );
  }
  async getTransactionLedger(transactionId: number) {
  const result = await this.sqlite.query(
    `
    SELECT 
      t.id,
      t.totalAmount,
      COALESCE(SUM(p.amount), 0) as paidAmount,
      (t.totalAmount - COALESCE(SUM(p.amount), 0)) as outstanding
    FROM transactions t
    LEFT JOIN payments p
      ON p.transactionId = t.id
    WHERE t.id = ?
    GROUP BY t.id
    `,
    [transactionId]
  );

  return result.values?.[0];
}

async getVendorLedger(projectId: number, vendorId: number) {

  const result = await this.sqlite.query(
    `
    SELECT
      COALESCE(SUM(t.totalAmount), 0) as totalPurchased,
      COALESCE(SUM(paid.totalPaid), 0) as totalPaid,
      COALESCE(SUM(t.totalAmount - COALESCE(paid.totalPaid, 0)), 0) as totalOutstanding
    FROM transactions t
    LEFT JOIN (
      SELECT transactionId, SUM(amount) as totalPaid
      FROM payments
      GROUP BY transactionId
    ) paid ON paid.transactionId = t.id
    WHERE t.vendorId = ?
    AND t.projectId = ?
    `,
    [vendorId, projectId]
  );

  return result.values?.[0] ?? {
    totalPurchased: 0,
    totalPaid: 0,
    totalOutstanding: 0
  };
}
async getVendorTransactionsWithBalance(
  projectId: number,
  vendorId: number
) {

  const result = await this.sqlite.query(
    `
    SELECT 
      t.id,
      t.date,
      t.totalAmount,
      COALESCE(SUM(p.amount), 0) as paidAmount,
      (t.totalAmount - COALESCE(SUM(p.amount), 0)) as outstanding
    FROM transactions t
    LEFT JOIN payments p
      ON p.transactionId = t.id
    WHERE t.projectId = ?
    AND t.vendorId = ?
    GROUP BY t.id
    ORDER BY t.date
    `,
    [projectId, vendorId]
  );

  return result.values ?? [];
}

// async validateMilestonePayment(milestoneId: number, amount: number) {

//   const ledger = await this.milestoneService
//   .getMilestoneLedger(milestoneId);


//   if (!ledger) return false;

//   if (amount > ledger.outstanding) {
//     throw new Error('Payment exceeds milestone outstanding amount.');
//   }

//   return true;
// }

async validateMilestonePayment(
  milestoneId: number,
  amount: number
) {

  const ledger = await this.milestoneService
    .getMilestoneLedger(milestoneId);

  if (!ledger) {
    throw new Error('Milestone not found');
  }

  if (amount > ledger.outstanding) {
    throw new Error(
      'Payment exceeds milestone outstanding amount.'
    );
  }

  return true;
}


}
