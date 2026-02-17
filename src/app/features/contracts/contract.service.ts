import { Injectable } from '@angular/core';
import { SQLiteService } from '../../core/services/sqlite.service';
import { Contract } from '../../shared/models/contract.model';
import { ContractLedger } from '../../shared/models/contract-ledger.model';

@Injectable({ providedIn: 'root' })
export class ContractService {

  constructor(private sqlite: SQLiteService) {}

  async create(contract: Contract) {
    await this.sqlite.run(
      `
      INSERT INTO contracts
      (projectId, vendorId, title, description,
       totalAmount, startDate, endDate,
       createdBy, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        contract.projectId,
        contract.vendorId,
        contract.title,
        contract.description ?? null,
        contract.totalAmount,
        contract.startDate ?? null,
        contract.endDate ?? null,
        contract.createdBy ?? null,
        new Date().toISOString()
      ]
    );
  }

  async getByProject(projectId: number) {
    return await this.sqlite.query(
      `
      SELECT *
      FROM contracts
      WHERE projectId = ?
      ORDER BY createdAt DESC
      `,
      [projectId]
    );
  }

  async getById(id: number) {
    const result = await this.sqlite.query(
      `SELECT * FROM contracts WHERE id = ?`,
      [id]
    );
    return result.values?.[0];
  }

  async delete(id: number) {
    await this.sqlite.run(
      `UPDATE contracts SET isActive = 0 WHERE id = ?`,
      [id]
    );
  }
  // ✅ Update Contract
async update(contract: Contract) {
  await this.sqlite.run(
    `
    UPDATE contracts
    SET
      vendorId = ?,
      title = ?,
      description = ?,
      totalAmount = ?,
      startDate = ?,
      endDate = ?
    WHERE id = ?
    `,
    [
      contract.vendorId,
      contract.title,
      contract.description ?? null,
      contract.totalAmount,
      contract.startDate ?? null,
      contract.endDate ?? null,
      contract.id
    ]
  );
}

async getContractLedger(
  contractId: number
): Promise<ContractLedger | undefined> {

  const result = await this.sqlite.query(
    `
    SELECT
      c.id as contractId,
      c.totalAmount as contractTotal,
      COALESCE(SUM(m.plannedAmount), 0) as totalPlanned,
      COALESCE(SUM(p.amount), 0) as totalPaid,
      (c.totalAmount - COALESCE(SUM(p.amount), 0)) as totalOutstanding
    FROM contracts c
    LEFT JOIN contract_milestones m
      ON m.contractId = c.id
    LEFT JOIN payments p
      ON p.milestoneId = m.id
    WHERE c.id = ?
    GROUP BY c.id
    `,
    [contractId]
  );

  const row = result.values?.[0];

  if (!row) return undefined;

  const completion =
    row.contractTotal > 0
      ? Number(((row.totalPaid / row.contractTotal) * 100).toFixed(2))
      : 0;

  return {
    contractId: row.contractId,
    contractTotal: row.contractTotal,
    totalPlanned: row.totalPlanned,
    totalPaid: row.totalPaid,
    totalOutstanding: row.totalOutstanding,
    completionPercentage: completion
  };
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
