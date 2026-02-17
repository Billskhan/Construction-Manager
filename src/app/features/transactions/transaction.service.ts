import { Injectable } from '@angular/core';
import { SQLiteService } from '../../core/services/sqlite.service';
import { Transaction } from '../../shared/models/transaction.model';
import { TransactionItem } from '../../shared/models/transaction-item.model';

@Injectable({ providedIn: 'root' })
export class TransactionService {

  constructor(private sqlite: SQLiteService) {}

async getByProject(projectId: number): Promise<Transaction[]> {
  const res = await this.sqlite.query(
    `
    SELECT
      t.*,
      COALESCE(a.status, 'PENDING') AS ackStatus
    FROM transactions t
    LEFT JOIN acknowledgements a
      ON a.transactionId = t.id
    WHERE t.projectId = ?
    ORDER BY t.date DESC
    `,
    [projectId]
  );

  return res.values || [];
}

  async create(tx: Transaction, items: TransactionItem[]): Promise<number> {
    //await this.sqlite.init();  
    const result = await this.sqlite.run(
      `INSERT INTO transactions 
       (projectId, stageId, subStageId,vendorId, contractId, date, entryType, paymentMode, totalAmount, creditAmount, comments, createdBy, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        tx.projectId,
        tx.stageId,
        tx.subStageId,
        tx.vendorId,
        tx.contractId ?? null,
        tx.date,
        tx.entryType,
        tx.paymentMode,
        tx.totalAmount,
        tx.creditAmount,
        tx.comments ?? '',
        tx.createdBy ?? null,
        new Date().toISOString(),
      ]
     
    );

    const transactionId = result.changes?.lastId!;

    for (const item of items) {
      await this.sqlite.run(
        `INSERT INTO transaction_items
         (transactionId, category, subCategory, itemName, quantity, unit, length, rate, carriage, amount)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          transactionId,
          item.category,
          item.subCategory,
          item.itemName,
          item.quantity,
          item.unit,
          item.length ?? null,
          item.rate,
          item.carriage ?? 0,
          item.amount,
        ]
      );
    }
    // after inserting transaction + items
await this.sqlite.run(
  `INSERT INTO acknowledgements
   (transactionId, status, method)
   VALUES (?, 'PENDING', 'APP')`,
  [transactionId]
);
 return transactionId!;
  }
  async getContractUtilization(contractId: number) {

  const result = await this.sqlite.query(
    `
    SELECT
      c.id,
      c.totalAmount,
      COALESCE(SUM(t.totalAmount), 0) as utilized,
      (c.totalAmount - COALESCE(SUM(t.totalAmount), 0)) as remaining
    FROM contracts c
    LEFT JOIN transactions t
      ON t.contractId = c.id
    WHERE c.id = ?
    GROUP BY c.id
    `,
    [contractId]
  );

  return result.values?.[0];
}

}
