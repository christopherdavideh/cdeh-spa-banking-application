import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import {
  MovimientoService,
  NotificationService,
  ClienteService,
  CuentaService,
} from '../../services';
import {
  MovimientoResponse,
  ClienteResponse,
  CuentaResponse,
} from '../../interface';
import { CurrencyUtils, DateUtils } from '../../utils';
import {
  TableComponent,
  TableColumn,
  TableAction,
} from '../../components/table/table.component';
import { ButtonComponent } from '../../components/button/button.component';

@Component({
  selector: 'app-movimiento-list',
  standalone: true,
  imports: [CommonModule, TableComponent, ButtonComponent],
  templateUrl: './transaction-list.component.html',
  styleUrls: ['./transaction-list.component.scss'],
})
export class MovimientoListComponent implements OnInit {
  movimientos: MovimientoResponse[] = [];
  clientes: ClienteResponse[] = [];
  cuentas: CuentaResponse[] = [];
  movimientosWithData: any[] = [];

  columns: TableColumn[] = [
    { key: 'clientName', label: 'Cliente', sortable: true },
    { key: 'sourceAccount', label: 'Cuenta', sortable: true },
    { key: 'formattedAmount', label: 'Monto', sortable: true },
    { key: 'formattedBalance', label: 'Saldo Disponible', sortable: true },
    { key: 'formattedDate', label: 'Fecha', sortable: true },
    { key: 'statusText', label: 'Estado', sortable: true },
  ];

  actions: TableAction[] = [
    {
      label: 'Ver',
      variant: 'primary',
      action: (movimiento) => this.viewMovimiento(movimiento),
    },
    {
      label: 'Editar',
      variant: 'secondary',
      action: (movimiento) => this.editMovimiento(movimiento),
    },
    {
      label: 'Eliminar',
      variant: 'danger',
      action: (movimiento) => this.deleteMovimiento(movimiento),
    },
  ];

  constructor(
    private readonly movimientoService: MovimientoService,
    private readonly clienteService: ClienteService,
    private readonly cuentaService: CuentaService,
    private readonly notificationService: NotificationService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  private loadData(): void {
    forkJoin({
      movimientos: this.movimientoService.getAllMovimientos(),
      clientes: this.clienteService.getAllClientes(),
      cuentas: this.cuentaService.getAllCuentas(),
    }).subscribe({
      next: ({ movimientos, clientes, cuentas }) => {
        this.movimientos = movimientos || [];
        this.clientes = clientes || [];
        this.cuentas = cuentas || [];
        this.processMovimientosData();
      },
      error: (error) => {
        this.notificationService.showError('Error al cargar los datos');
        console.error('Error loading data:', error);
      },
    });
  }

  private processMovimientosData(): void {
    this.movimientosWithData = this.movimientos.map((movimiento) => {
      const cliente = this.clientes.find((c) => c.id === movimiento.customerId);
      const cuenta = this.cuentas.find(
        (c) => c.accountNumber === movimiento.sourceAccount
      );

      return {
        ...movimiento,
        clientName: cliente ? cliente.party.name : 'Cliente no encontrado',
        accountType: cuenta ? cuenta.accountType : 'N/A',
        formattedAmount: CurrencyUtils.formatCurrency(movimiento.amount),
        formattedBalance: CurrencyUtils.formatCurrency(
          movimiento.availableBalance
        ),
        formattedDate: DateUtils.formatDateTime(movimiento.createdAt || ''),
        statusText: movimiento.transactionStatus ? 'Activo' : 'Inactivo',
      };
    });
  }

  navigateToCreate(): void {
    this.router.navigate(['/movimientos/crear']);
  }

  viewMovimiento(movimiento: MovimientoResponse): void {
    this.router.navigate(['/movimientos', movimiento.id]);
  }

  editMovimiento(movimiento: MovimientoResponse): void {
    this.router.navigate(['/movimientos', movimiento.id, 'editar']);
  }

  deleteMovimiento(movimiento: MovimientoResponse): void {
    if (confirm('¿Está seguro de que desea eliminar este movimiento?')) {
      this.movimientoService.deleteMovimiento(movimiento.id).subscribe({
        next: () => {
          this.notificationService.showSuccess(
            'Movimiento eliminado exitosamente'
          );
          this.loadData();
        },
        error: (error) => {
          this.notificationService.showError('Error al eliminar el movimiento');
          console.error('Error deleting movimiento:', error);
        },
      });
    }
  }
}
