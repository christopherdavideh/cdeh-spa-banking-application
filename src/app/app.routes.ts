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
    path: 'clientes',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/customer-list/customer-list.component').then(
            (m) => m.ClienteListComponent
          ),
      },
      {
        path: 'crear',
        loadComponent: () =>
          import('./pages/customer-form/customer-form.component').then(
            (m) => m.ClienteFormComponent
          ),
      },
      {
        path: ':id/editar',
        loadComponent: () =>
          import('./pages/customer-form/customer-form.component').then(
            (m) => m.ClienteFormComponent
          ),
      },
    ],
  },
  {
    path: 'cuentas',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/account-list/account-list.component').then(
            (m) => m.CuentaListComponent
          ),
      },
      {
        path: 'crear',
        loadComponent: () =>
          import('./pages/account-form/account-form.component').then(
            (m) => m.CuentaFormComponent
          ),
      },
      {
        path: ':id/editar',
        loadComponent: () =>
          import('./pages/account-form/account-form.component').then(
            (m) => m.CuentaFormComponent
          ),
      },
    ],
  },
  {
    path: 'movimientos',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/transaction-list/transaction-list.component').then(
            (m) => m.MovimientoListComponent
          ),
      },
      {
        path: 'crear',
        loadComponent: () =>
          import('./pages/transaction-form/transaction-form.component').then(
            (m) => m.MovimientoFormComponent
          ),
      },
      {
        path: ':id/editar',
        loadComponent: () =>
          import('./pages/transaction-form/transaction-form.component').then(
            (m) => m.MovimientoFormComponent
          ),
      },
    ],
  },
  {
    path: 'reportes',
    loadComponent: () =>
      import('./pages/reportes/reportes.component').then(
        (m) => m.ReportesComponent
      ),
  },
  {
    path: '**',
    redirectTo: '/clientes',
  },
];
