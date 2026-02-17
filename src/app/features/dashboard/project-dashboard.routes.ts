import { Routes } from '@angular/router';
import { ProjectDashboardComponent } from './project-dashboard.component';
import { ContractFormComponent } from '../contracts/contract-form.component';

export const PROJECT_DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    component: ProjectDashboardComponent,
  },

];