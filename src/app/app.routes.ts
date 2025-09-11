import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/dashboard/dashboard.component').then(
        (m) => m.DashboardComponent
      ),
  },
  {
    path: 'customers',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/customer-list/customer-list.component').then(
            (m) => m.CustomerListComponent
          ),
      },
      {
        path: 'create',
        loadComponent: () =>
          import('./pages/customer-form/customer-form.component').then(
            (m) => m.CustomerFormComponent
          ),
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./pages/customer-form/customer-form.component').then(
            (m) => m.CustomerFormComponent
          ),
      },
    ],
  },
  {
    path: 'accounts',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/account-list/account-list.component').then(
            (m) => m.AccountListComponent
          ),
      },
      {
        path: 'create',
        loadComponent: () =>
          import('./pages/account-form/account-form.component').then(
            (m) => m.AccountFormComponent
          ),
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./pages/account-form/account-form.component').then(
            (m) => m.AccountFormComponent
          ),
      },
    ],
  },
  {
    path: 'transactions',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/transaction-list/transaction-list.component').then(
            (m) => m.TransactionListComponent
          ),
      },
      {
        path: 'create',
        loadComponent: () =>
          import('./pages/transaction-form/transaction-form.component').then(
            (m) => m.TransactionFormComponent
          ),
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./pages/transaction-form/transaction-form.component').then(
            (m) => m.TransactionFormComponent
          ),
      },
    ],
  },
  {
    path: 'reports',
    loadComponent: () =>
      import('./pages/reports/report.component').then(
        (m) => m.ReportesComponent
      ),
  },
  {
    path: '**',
    redirectTo: '/dashboard',
  },
];
