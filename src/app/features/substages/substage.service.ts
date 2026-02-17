import { Injectable } from '@angular/core';
import { SQLiteService } from '../../core/services/sqlite.service';
import { SubStage } from '../../shared/models/substage.model';

@Injectable({ providedIn: 'root' })
export class SubStageService {

  constructor(private sqlite: SQLiteService) {}

  async getByStage(stageId: number): Promise<SubStage[]> {
    const res = await this.sqlite.query(
      `
      SELECT *
      FROM substages
      WHERE stageId = ?
      ORDER BY sequence
      `,
      [stageId]
    );

    return res.values ?? [];
  }

  async create(sub: SubStage) {
    await this.sqlite.run(
      `
      INSERT INTO substages
      (stageId, name, sequence, budget, isActive)
      VALUES (?, ?, ?, ?, ?)
      `,
      [
        sub.stageId,
        sub.name,
        sub.sequence ?? 1,
        sub.budget ?? null,
        sub.isActive ?? 1
      ]
    );
  }
}
