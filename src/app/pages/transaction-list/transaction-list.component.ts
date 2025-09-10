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
      action: (transaction) => {
        console.log('Acción Ver clickeada para:', transaction);
        this.viewTransaction(transaction);
      },
    },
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
        console.log('Acción Eliminar clickeada para:', transaction);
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
      next: ({ transactions, customers, accounts }) => {
        this.transactions = transactions || [];
        this.customers = customers || [];
        this.accounts = accounts || [];
        this.processTransactionsData();
      },
      error: (error) => {
        this.notificationService.showError('Error al cargar los datos');
        console.error('Error loading data:', error);
      },
    });
  }

  private processTransactionsData(): void {
    this.transactionsWithData = this.transactions.map((transaction) => {
      const customer = this.customers.find(
        (c) => c.id === transaction.customerId
      );
      const account = this.accounts.find(
        (a) => a.accountNumber === transaction.sourceAccount
      );

      return {
        ...transaction,
        clientName: customer ? customer.party.name : 'Cliente no encontrado',
        accountType: account ? account.accountType : 'N/A',
        formattedAmount: CurrencyUtils.formatCurrency(transaction.amount),
        formattedBalance: CurrencyUtils.formatCurrency(
          transaction.availableBalance
        ),
        formattedDate: DateUtils.formatDateTime(transaction.createdAt || ''),
        statusText: transaction.transactionStatus ? 'Activo' : 'Inactivo',
      };
    });
  }

  navigateToCreate(): void {
    console.log('=== INICIO NAVEGACIÓN ===');
    console.log('Router disponible:', !!this.router);
    console.log('URL actual:', this.router.url);

    // Probar navegación simple primero
    console.log('Intentando navegación simple...');
    this.router
      .navigate(['/dashboard'])
      .then((result) => {
        console.log('Navegación a dashboard:', result);
        if (result) {
          console.log('Dashboard navigation OK, trying transactions/create...');
          setTimeout(() => {
            this.router
              .navigate(['/transactions', 'create'])
              .then((result2) => {
                console.log('Navegación a transactions/create:', result2);
              });
          }, 100);
        }
      })
      .catch((error) => {
        console.error('Error navegando a dashboard:', error);
      });
  }

  viewTransaction(transaction: TransactionResponse): void {
    console.log('Navegando a ver transacción:', transaction.id);
    try {
      const result = this.router.navigate(['/transactions', transaction.id]);
      result
        .then((success) => {
          console.log('Navegación Ver exitosa:', success);
        })
        .catch((error) => {
          console.error('Error en navegación Ver:', error);
        });
    } catch (error) {
      console.error('Error al intentar navegar a Ver:', error);
    }
  }

  editTransaction(transaction: TransactionResponse): void {
    console.log('Navegando a editar transacción:', transaction.id);
    try {
      const result = this.router.navigate([
        '/transactions',
        transaction.id,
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

  deleteTransaction(transaction: TransactionResponse): void {
    if (confirm('¿Está seguro de que desea eliminar esta transacción?')) {
      this.transactionService.deleteTransaction(transaction.id).subscribe({
        next: () => {
          this.notificationService.showSuccess(
            'Transacción eliminada exitosamente'
          );
          this.loadData();
        },
        error: (error) => {
          this.notificationService.showError(
            'Error al eliminar la transacción'
          );
          console.error('Error deleting transaction:', error);
        },
      });
    }
  }
}
