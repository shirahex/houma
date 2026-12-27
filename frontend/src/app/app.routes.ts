import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/health/health-page').then((file) => file.HealthPage),
  },
];
