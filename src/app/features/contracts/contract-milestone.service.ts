import { Injectable } from '@angular/core';
import { SQLiteService } from '../../core/services/sqlite.service';
import { ContractMilestone } from '../../shared/models/contract-milestone.model';
import { ContractMilestoneLedger } from '../../shared/models/contract-milestone-ledger.model';

@Injectable({ providedIn: 'root' })
export class ContractMilestoneService {

  constructor(private sqlite: SQLiteService) {}

  // ✅ Create Milestone
  async create(m: ContractMilestone) {
    await this.sqlite.run(
      `
      INSERT INTO contract_milestones
      (contractId, stageId, title, percentage,
       plannedAmount, dueDate, isCompleted)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        m.contractId,
        m.stageId ?? null,
        m.title,
        m.percentage ?? null,
        m.plannedAmount,
        m.dueDate ?? null,
        m.isCompleted ? 1 : 0
      ]
    );
  }

  // ✅ Get Milestones by Contract
  async getByContract(contractId: number) {
    return await this.sqlite.query(
      `
      SELECT *
      FROM contract_milestones
      WHERE contractId = ?
      ORDER BY id
      `,
      [contractId]
    );
  }

  // ✅ Delete Milestone
  async delete(id: number) {
    await this.sqlite.run(
      `
      DELETE FROM contract_milestones
      WHERE id = ?
      `,
      [id]
    );
  }

  // ✅ Update Milestone
  async update(m: ContractMilestone) {
    await this.sqlite.run(
      `
      UPDATE contract_milestones
      SET
        stageId = ?,
        title = ?,
        percentage = ?,
        plannedAmount = ?,
        dueDate = ?,
        isCompleted = ?
      WHERE id = ?
      `,
      [
        m.stageId ?? null,
        m.title,
        m.percentage ?? null,
        m.plannedAmount,
        m.dueDate ?? null,
        m.isCompleted ? 1 : 0,
        m.id
      ]
    );
  }

  async getMilestoneLedger(milestoneId: number): Promise<ContractMilestoneLedger | undefined> {
  const res = await this.sqlite.query(
    `
    SELECT
      m.id,
      m.title,
      m.plannedAmount,
      COALESCE(SUM(p.amount), 0) as paidAmount,
      (m.plannedAmount - COALESCE(SUM(p.amount), 0)) as outstanding
    FROM contract_milestones m
    LEFT JOIN payments p
      ON p.milestoneId = m.id
    WHERE m.id = ?
    GROUP BY m.id
    `,
    [milestoneId]
  );

  return res.values?.[0] as ContractMilestoneLedger;

}



}
