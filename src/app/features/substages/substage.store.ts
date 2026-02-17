import { Injectable, signal } from '@angular/core';
import { SubStage } from '../../shared/models/substage.model';
import { SubStageService } from './substage.service';

@Injectable({ providedIn: 'root' })
export class SubStageStore {

  substages = signal<SubStage[]>([]);
  loading = signal(false);

  constructor(private service: SubStageService) {}

  async load(stageId: number) {
    this.loading.set(true);
    const data = await this.service.getByStage(stageId);
    this.substages.set(data);
    this.loading.set(false);
  }

  clear() {
    this.substages.set([]);
  }
}
