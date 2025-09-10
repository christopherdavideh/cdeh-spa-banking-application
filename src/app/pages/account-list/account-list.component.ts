import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import {
  CuentaService,
  NotificationService,
  ClienteService,
} from '../../services';
import { CuentaResponse, ClienteResponse } from '../../interface';
import { CurrencyUtils } from '../../utils';
import {
  TableComponent,
  TableColumn,
  TableAction,
} from '../../components/table/table.component';
import { ButtonComponent } from '../../components/button/button.component';

@Component({
  selector: 'app-cuenta-list',
  standalone: true,
  imports: [CommonModule, TableComponent, ButtonComponent],
  templateUrl: './account-list.component.html',
  styleUrls: ['./account-list.component.scss'],
})
export class CuentaListComponent implements OnInit {
  cuentas: CuentaResponse[] = [];
  clientes: ClienteResponse[] = [];
  cuentasWithClientData: any[] = [];

  columns: TableColumn[] = [
    { key: 'accountNumber', label: 'Número de Cuenta', sortable: true },
    { key: 'clientName', label: 'Cliente', sortable: true },
    { key: 'accountType', label: 'Tipo', sortable: true },
    { key: 'formattedBalance', label: 'Saldo', sortable: true },
    { key: 'accountStatusText', label: 'Estado', sortable: true },
  ];

  actions: TableAction[] = [
    {
      label: 'Ver',
      variant: 'primary',
      action: (cuenta) => this.viewCuenta(cuenta),
    },
    {
      label: 'Editar',
      variant: 'secondary',
      action: (cuenta) => this.editCuenta(cuenta),
    },
    {
      label: 'Eliminar',
      variant: 'danger',
      action: (cuenta) => this.deleteCuenta(cuenta),
    },
  ];

  constructor(
    private readonly cuentaService: CuentaService,
    private readonly clienteService: ClienteService,
    private readonly notificationService: NotificationService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  private loadData(): void {
    // Load both cuentas and clientes to show client names
    forkJoin({
      cuentas: this.cuentaService.getAllCuentas(),
      clientes: this.clienteService.getAllClientes(),
    }).subscribe({
      next: ({ cuentas, clientes }) => {
        this.cuentas = cuentas || [];
        this.clientes = clientes || [];
        this.processCuentasData();
      },
      error: (error) => {
        this.notificationService.showError('Error al cargar los datos');
        console.error('Error loading data:', error);
      },
    });
  }

  private processCuentasData(): void {
    this.cuentasWithClientData = this.cuentas.map((cuenta) => {
      const cliente = this.clientes.find((c) => c.id === cuenta.customerId);
      return {
        ...cuenta,
        clientName: cliente ? cliente.party.name : 'Cliente no encontrado',
        formattedBalance: CurrencyUtils.formatCurrency(cuenta.initialBalance),
        accountStatusText: cuenta.accountStatus ? 'Activa' : 'Inactiva',
      };
    });
  }

  navigateToCreate(): void {
    this.router.navigate(['/cuentas/crear']);
  }

  viewCuenta(cuenta: CuentaResponse): void {
    this.router.navigate(['/cuentas', cuenta.id]);
  }

  editCuenta(cuenta: CuentaResponse): void {
    this.router.navigate(['/cuentas', cuenta.id, 'editar']);
  }

  deleteCuenta(cuenta: CuentaResponse): void {
    if (
      confirm(
        `¿Está seguro de que desea eliminar la cuenta ${cuenta.accountNumber}?`
      )
    ) {
      this.cuentaService.deleteCuenta(cuenta.id).subscribe({
        next: () => {
          this.notificationService.showSuccess('Cuenta eliminada exitosamente');
          this.loadData();
        },
        error: (error) => {
          this.notificationService.showError('Error al eliminar la cuenta');
          console.error('Error deleting cuenta:', error);
        },
      });
    }
  }
}
