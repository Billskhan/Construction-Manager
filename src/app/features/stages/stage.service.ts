import { Injectable } from '@angular/core';
import { SQLiteService } from '../../core/services/sqlite.service';
import { Stage } from '../../shared/models/stage.model';

@Injectable({ providedIn: 'root' })
export class StageService {

  constructor(private sqlite: SQLiteService) {}

  async getByProject(projectId: number): Promise<Stage[]> {
   // await this.sqlite.init();  
    const res = await this.sqlite.query(
      ` SELECT 
      s.id,
      s.projectId,
      s.name,
      s.sequence,
      s.budget,
      s.isActive,

      COALESCE(SUM(t.totalAmount), 0) AS actual

    FROM stages s

    LEFT JOIN transactions t
      ON t.stageId = s.id
      AND t.projectId = s.projectId

    WHERE s.projectId = ?

    GROUP BY s.id
    ORDER BY s.sequence
    `,
      [projectId]
    );
    return res.values ?? [];
  }

  async create(stage: Stage) {
    await this.sqlite.run(
      `INSERT INTO stages (projectId, name, sequence, budget, isActive)
       VALUES (?, ?, ?, ?, ?)`,
      [
        stage.projectId,
        stage.name,
        stage.sequence,
        stage.budget ?? null,
        stage.isActive ? 1 : 0,
      ]
    );
  }
}
