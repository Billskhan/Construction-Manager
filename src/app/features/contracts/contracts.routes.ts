import { Routes } from '@angular/router';
import { ContractListComponent } from './contract-list.component';
import { ContractFormComponent } from './contract-form.component';
import { ContractDetailComponent } from './contract-detail.component';

export const CONTRACT_ROUTES: Routes = [
  {
    path: '',
    component: ContractListComponent
  },
  {
    path: 'new',
    component: ContractFormComponent
  },
     {
    path: ':contractId/edit',
    component: ContractFormComponent
  },
  {
    path: ':contractId',
    component: ContractDetailComponent
  }

];
