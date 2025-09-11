import { Component, OnInit, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import {
  TransactionService,
  NotificationService,
  CustomerService,
  AccountService,
} from '../../services';
import {
  TransactionResponse,
  ClientResponse,
  AccountResponse,
} from '../../interface';
import { CurrencyUtils, DateUtils } from '../../utils';
import {
  TableComponent,
  TableColumn,
  TableAction,
} from '../../components/table/table.component';
import { ButtonComponent } from '../../components/button/button.component';

@Component({
  selector: 'app-transaction-list',
  standalone: true,
  imports: [CommonModule, TableComponent, ButtonComponent],
  templateUrl: './transaction-list.component.html',
  styleUrls: ['./transaction-list.component.scss'],
})
export class TransactionListComponent implements OnInit {
  transactions: TransactionResponse[] = [];
  customers: ClientResponse[] = [];
  accounts: AccountResponse[] = [];
  transactionsWithData: any[] = [];

  columns: TableColumn[] = [
    { key: 'customerName', label: 'Cliente', sortable: true },
    { key: 'sourceAccount', label: 'Cuenta', sortable: true },
    { key: 'accountType', label: 'Tipo', sortable: true },
    { key: 'formattedAmount', label: 'Monto', sortable: true },
    { key: 'formattedBalance', label: 'Saldo Disponible', sortable: true },
    { key: 'formattedDate', label: 'Fecha', sortable: true },
    { key: 'statusText', label: 'Estado', sortable: true },
  ];

  actions: TableAction[] = [
    {
      label: 'Editar',
      variant: 'secondary',
      action: (transaction) => {
        console.log('Acción Editar clickeada para:', transaction);
        this.editTransaction(transaction);
      },
    },
    {
      label: 'Eliminar',
      variant: 'danger',
      action: (transaction) => {
        this.deleteTransaction(transaction);
      },
    },
  ];

  constructor(
    private readonly transactionService: TransactionService,
    private readonly customerService: CustomerService,
    private readonly accountService: AccountService,
    private readonly notificationService: NotificationService,
    private readonly router: Router,
    private readonly ngZone: NgZone
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  private loadData(): void {
    forkJoin({
      transactions: this.transactionService.getAllTransactions(),
      customers: this.customerService.getAllCustomers(),
      accounts: this.accountService.getAllAccounts(),
    }).subscribe({
      next: ({ transactions }) => {
        this.transactions = transactions || [];
        this.processTransactionsData();
      },
      error: (error) => {
        this.notificationService.showError(
          `Error al cargar los datos: ${error.error.message || error.message}`
        );
        console.error('Error loading data:', error);
      },
    });
  }

  private processTransactionsData(): void {
    this.transactionsWithData = this.transactions.map((transaction) => {
      return {
        ...transaction,
        formattedAmount: CurrencyUtils.formatCurrency(transaction.amount),
        formattedBalance: CurrencyUtils.formatCurrency(
          transaction.availableBalance
        ),
        formattedDate: DateUtils.formatDateTime(transaction.createdAt || ''),
        statusText: transaction.transactionStatus ? 'Activo' : 'Inactivo',
      };
    });
  }

  editTransaction(transaction: TransactionResponse): void {
    try {
      const result = this.router.navigate([
        '/transactions',
        transaction.transactionId,
        'edit',
      ]);
      result
        .then((success) => {
          console.log('Navegación Editar exitosa:', success);
        })
        .catch((error) => {
          console.error('Error en navegación Editar:', error);
        });
    } catch (error) {
      console.error('Error al intentar navegar a Editar:', error);
    }
  }

  navigateToCreate(): void {
    const result = this.router.navigate(['/transactions', 'create']);
  }

  deleteTransaction(transaction: TransactionResponse): void {
    if (confirm('¿Está seguro de que desea eliminar esta transacción?')) {
      this.transactionService
        .deleteTransaction(transaction.transactionId)
        .subscribe({
          next: () => {
            this.notificationService.showSuccess(
              'Transacción eliminada exitosamente'
            );
            this.loadData();
          },
          error: (error) => {
            this.notificationService.showError(
              `Error al eliminar la transacción: ${
                error.error.message || error.message
              }`
            );
          },
        });
    }
  }
}
