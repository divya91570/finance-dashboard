import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { 
    path: 'dashboard', 
    loadComponent: () => import('./components/dashboard/dashboard.component').then(c => c.DashboardComponent)
  },
  { 
    path: 'transactions', 
    loadComponent: () => import('./components/transactions/transactions.component').then(c => c.TransactionsComponent)
  },
  { 
    path: 'insights', 
    loadComponent: () => import('./components/insights/insights.component').then(c => c.InsightsComponent)
  }
];
