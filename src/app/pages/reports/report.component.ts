import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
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
} from '../../components/table/table.component';
import { ButtonComponent } from '../../components/button/button.component';
import { InputComponent } from '../../components/input/input.component';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TableComponent,
    ButtonComponent,
    InputComponent,
  ],
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.scss'],
})
export class ReportesComponent implements OnInit {
  filterForm: FormGroup;
  customers: ClientResponse[] = [];
  accounts: AccountResponse[] = [];
  customerAccounts: AccountResponse[] = [];
  reportData: any[] = [];

  totalDeposits = 0;
  totalWithdrawals = 0;
  netBalance = 0;

  columns: TableColumn[] = [
    { key: 'clientName', label: 'Cliente', sortable: true },
    { key: 'sourceAccount', label: 'Cuenta', sortable: true },
    { key: 'accountType', label: 'Tipo Cuenta', sortable: true },
    { key: 'formattedAmount', label: 'Monto', sortable: true },
    { key: 'formattedInitialBalance', label: 'Saldo Inicial', sortable: true },
    { key: 'formattedAvailableBalance', label: 'Saldo Final', sortable: true },
    { key: 'formattedDate', label: 'Fecha', sortable: true },
    { key: 'transactionType', label: 'Tipo', sortable: true },
  ];

  constructor(
    private readonly fb: FormBuilder,
    private readonly transactionService: TransactionService,
    private readonly customerService: CustomerService,
    private readonly accountService: AccountService,
    private readonly notificationService: NotificationService
  ) {
    this.filterForm = this.createFilterForm();
  }

  ngOnInit(): void {
    this.loadInitialData();
    this.setDefaultDates();
  }

  private createFilterForm(): FormGroup {
    return this.fb.group({
      customerId: [''],
      sourceAccount: [''],
      startDate: [''],
      endDate: [''],
    });
  }

  private setDefaultDates(): void {
    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    this.filterForm.patchValue({
      startDate: firstDayOfMonth.toISOString().split('T')[0],
      endDate: today.toISOString().split('T')[0],
    });
  }

  private loadInitialData(): void {
    forkJoin({
      customers: this.customerService.getAllCustomers(),
      accounts: this.accountService.getAllAccounts(),
    }).subscribe({
      next: ({ customers, accounts }) => {
        this.customers = customers || [];
        this.accounts = accounts || [];
        this.applyFilters();
      },
      error: (error) => {
        this.notificationService.showError('Error al cargar los datos');
        console.error('Error loading data:', error);
      },
    });
  }

  onCustomerChange(): void {
    const customerId = this.filterForm.get('customerId')?.value;
    if (customerId) {
      this.customerAccounts = this.accounts.filter(
        (c) => c.customerId === customerId
      );
    } else {
      this.customerAccounts = [];
    }

    // Reset account selection
    this.filterForm.get('sourceAccount')?.setValue('');
  }

  applyFilters(): void {
    const filters = this.filterForm.value;

    if (filters.customerId && filters.sourceAccount) {
      // Specific customer and account
      const startDate = filters.startDate
        ? new Date(filters.startDate).toISOString()
        : undefined;
      const endDate = filters.endDate
        ? new Date(filters.endDate + 'T23:59:59').toISOString()
        : undefined;

      this.transactionService
        .getTransactionsByCustomerAndAccount(
          filters.customerId,
          filters.sourceAccount,
          startDate,
          endDate
        )
        .subscribe({
          next: (transactions) => {
            this.processReportData(transactions);
          },
          error: (error) => {
            this.notificationService.showError(
              'Error al cargar los movimientos'
            );
            console.error('Error loading movimientos:', error);
          },
        });
    } else {
      // All movements with date filter
      this.transactionService.getAllTransactions().subscribe({
        next: (transactions) => {
          let filteredTransactions = transactions;

          // Apply customer filter
          if (filters.customerId) {
            filteredTransactions = filteredTransactions.filter(
              (m) => m.customerId === filters.customerId
            );
          }

          // Apply account filter
          if (filters.sourceAccount) {
            filteredTransactions = filteredTransactions.filter(
              (m) => m.sourceAccount === filters.sourceAccount
            );
          }

          // Apply date filters
          if (filters.startDate) {
            const startDate = new Date(filters.startDate);
            filteredTransactions = filteredTransactions.filter(
              (m) => new Date(m.createdAt || '') >= startDate
            );
          }

          if (filters.endDate) {
            const endDate = new Date(filters.endDate + 'T23:59:59');
            filteredTransactions = filteredTransactions.filter(
              (m) => new Date(m.createdAt || '') <= endDate
            );
          }

          this.processReportData(filteredTransactions);
        },
        error: (error) => {
          this.notificationService.showError('Error al cargar los movimientos');
          console.error('Error loading movimientos:', error);
        },
      });
    }
  }

  private processReportData(transactions: TransactionResponse[]): void {
    this.reportData = transactions.map((transaction) => {
      const customer = this.customers.find(
        (c) => c.customerId === transaction.customerId
      );
      const account = this.accounts.find(
        (c) => c.accountNumber === transaction.sourceAccount
      );

      return {
        ...transaction,
        clientName: customer ? customer.party.name : 'Cliente no encontrado',
        accountType: account ? account.accountType : 'N/A',
        formattedAmount: CurrencyUtils.formatCurrency(transaction.amount),
        formattedInitialBalance: CurrencyUtils.formatCurrency(
          transaction.initialBalance || 0
        ),
        formattedAvailableBalance: CurrencyUtils.formatCurrency(
          transaction.availableBalance || 0
        ),
        formattedDate: DateUtils.formatDateTime(transaction.createdAt || ''),
        transactionType: transaction.amount > 0 ? 'Depósito' : 'Retiro',
      };
    });

    this.calculateSummary();
  }

  private calculateSummary(): void {
    this.totalDeposits = this.reportData
      .filter((m) => m.amount > 0)
      .reduce((sum, m) => sum + m.amount, 0);

    this.totalWithdrawals = Math.abs(
      this.reportData
        .filter((m) => m.amount < 0)
        .reduce((sum, m) => sum + m.amount, 0)
    );

    this.netBalance = this.totalDeposits - this.totalWithdrawals;
  }

  clearFilters(): void {
    this.filterForm.reset();
    this.setDefaultDates();
    this.customerAccounts = [];
    this.applyFilters();
  }

  formatCurrency(amount: number): string {
    return CurrencyUtils.formatCurrency(amount);
  }

  downloadPDF(): void {
    if (this.reportData.length === 0) {
      this.notificationService.showWarning('No hay datos para exportar');
      return;
    }

    // Simple PDF generation using window.print() with CSS
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      const filters = this.filterForm.value;
      const customer = filters.customerId
        ? this.customers.find((c) => c.customerId === filters.customerId) ||
          null
        : null;
      const account = filters.sourceAccount
        ? this.accounts.find(
            (c) => c.accountNumber === filters.sourceAccount
          ) || null
        : null;

      const htmlContent = this.generatePDFContent(customer, account, filters);
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
    }
  }

  private generatePDFContent(
    customer: ClientResponse | null,
    account: AccountResponse | null,
    filters: any
  ): string {
    const title = 'Reporte de Movimientos Bancarios';
    const dateRange = `${filters.startDate || 'Inicio'} - ${
      filters.endDate || 'Fin'
    }`;

    let tableRows = '';
    this.reportData.forEach((item) => {
      tableRows += `
        <tr>
          <td>${item.clientName}</td>
          <td>${item.sourceAccount}</td>
          <td>${item.accountType}</td>
          <td>${item.formattedAmount}</td>
          <td>${item.formattedAvailableBalance}</td>
          <td>${item.formattedDate}</td>
          <td>${item.transactionType}</td>
        </tr>
      `;
    });

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${title}</title>
          <style>
            @media print {
              body { margin: 0; font-family: Arial, sans-serif; }
              .header { text-align: center; margin-bottom: 30px; }
              .filters { margin-bottom: 20px; }
              .summary { margin-bottom: 30px; display: flex; justify-content: space-around; }
              .summary-item { text-align: center; }
              table { width: 100%; border-collapse: collapse; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 12px; }
              th { background-color: #f8f9fa; font-weight: bold; }
              .positive { color: #28a745; }
              .negative { color: #dc3545; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${title}</h1>
            <h3>Período: ${dateRange}</h3>
            ${
              customer
                ? `<p><strong>Cliente:</strong> ${customer.party.name}</p>`
                : ''
            }
            ${
              account
                ? `<p><strong>Cuenta:</strong> ${account.accountNumber}</p>`
                : ''
            }
          </div>

          <div class="summary">
            <div class="summary-item">
              <strong>Total Transacciones:</strong><br>
              ${this.reportData.length}
            </div>
            <div class="summary-item">
              <strong>Total Depósitos:</strong><br>
              <span class="positive">${this.formatCurrency(
                this.totalDeposits
              )}</span>
            </div>
            <div class="summary-item">
              <strong>Total Retiros:</strong><br>
              <span class="negative">${this.formatCurrency(
                this.totalWithdrawals
              )}</span>
            </div>
            <div class="summary-item">
              <strong>Balance Neto:</strong><br>
              <span class="${
                this.netBalance >= 0 ? 'positive' : 'negative'
              }">${this.formatCurrency(this.netBalance)}</span>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Cuenta</th>
                <th>Tipo</th>
                <th>Monto</th>
                <th>Saldo Final</th>
                <th>Fecha</th>
                <th>Tipo Transacción</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
          </table>
        </body>
      </html>
    `;
  }
}
