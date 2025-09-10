import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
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
  template: `
    <div class="reportes-container">
      <div class="page-header">
        <h2>Reportes de Movimientos</h2>
      </div>

      <div class="filters-section">
        <form [formGroup]="filterForm" class="filters-form">
          <div class="filters-grid">
            <div class="customer-field">
              <label for="customerId">Cliente</label>
              <select
                id="customerId"
                formControlName="customerId"
                class="form-select"
                (change)="onCustomerChange()"
              >
                <option value="">Todos los clientes</option>
                <option *ngFor="let cliente of clientes" [value]="cliente.id">
                  {{ cliente.party.name }} - {{ cliente.party.identification }}
                </option>
              </select>
            </div>

            <div class="account-field">
              <label for="sourceAccount">Cuenta</label>
              <select
                id="sourceAccount"
                formControlName="sourceAccount"
                class="form-select"
              >
                <option value="">Todas las cuentas</option>
                <option
                  *ngFor="let cuenta of customerAccounts"
                  [value]="cuenta.accountNumber"
                >
                  {{ cuenta.accountNumber }} - {{ cuenta.accountType }}
                </option>
              </select>
            </div>

            <app-input
              id="startDate"
              label="Fecha Inicio"
              type="text"
              formControlName="startDate"
            ></app-input>

            <app-input
              id="endDate"
              label="Fecha Fin"
              type="text"
              formControlName="endDate"
            ></app-input>
          </div>

          <div class="filter-actions">
            <app-button
              type="button"
              variant="primary"
              (clicked)="applyFilters()"
            >
              Aplicar Filtros
            </app-button>
            <app-button
              type="button"
              variant="secondary"
              (clicked)="clearFilters()"
            >
              Limpiar
            </app-button>
            <app-button
              type="button"
              variant="success"
              (clicked)="downloadPDF()"
              [disabled]="reportData.length === 0"
            >
              📄 Descargar PDF
            </app-button>
          </div>
        </form>
      </div>

      <div class="summary-section" *ngIf="reportData.length > 0">
        <div class="summary-cards">
          <div class="summary-card">
            <h3>Total Transacciones</h3>
            <p class="summary-value">{{ reportData.length }}</p>
          </div>
          <div class="summary-card">
            <h3>Total Depósitos</h3>
            <p class="summary-value positive">
              {{ formatCurrency(totalDeposits) }}
            </p>
          </div>
          <div class="summary-card">
            <h3>Total Retiros</h3>
            <p class="summary-value negative">
              {{ formatCurrency(totalWithdrawals) }}
            </p>
          </div>
          <div class="summary-card">
            <h3>Balance Neto</h3>
            <p
              class="summary-value"
              [class.positive]="netBalance >= 0"
              [class.negative]="netBalance < 0"
            >
              {{ formatCurrency(netBalance) }}
            </p>
          </div>
        </div>
      </div>

      <div class="table-section">
        <app-table
          [data]="reportData"
          [columns]="columns"
          [searchable]="true"
        ></app-table>
      </div>
    </div>
  `,
  styles: [
    `
      .reportes-container {
        padding: 24px;
      }

      .page-header {
        margin-bottom: 32px;
      }

      .page-header h2 {
        margin: 0;
        color: #333;
        font-size: 24px;
        font-weight: 600;
      }

      .filters-section {
        background: white;
        border-radius: 8px;
        padding: 24px;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        margin-bottom: 24px;
      }

      .filters-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 20px;
        margin-bottom: 20px;
      }

      .customer-field,
      .account-field {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }

      .customer-field label,
      .account-field label {
        font-size: 14px;
        font-weight: 500;
        color: #333;
      }

      .form-select {
        padding: 10px 12px;
        border: 2px solid #e0e0e0;
        border-radius: 5px;
        font-size: 14px;
        transition: border-color 0.3s ease;
        width: 100%;
        box-sizing: border-box;
      }

      .form-select:focus {
        outline: none;
        border-color: #ffd700;
      }

      .filter-actions {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
      }

      .summary-section {
        margin-bottom: 24px;
      }

      .summary-cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 16px;
      }

      .summary-card {
        background: white;
        border-radius: 8px;
        padding: 20px;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        text-align: center;
      }

      .summary-card h3 {
        margin: 0 0 12px 0;
        font-size: 14px;
        font-weight: 500;
        color: #666;
        text-transform: uppercase;
      }

      .summary-value {
        margin: 0;
        font-size: 24px;
        font-weight: 600;
        color: #333;
      }

      .summary-value.positive {
        color: #28a745;
      }

      .summary-value.negative {
        color: #dc3545;
      }

      .table-section {
        background: white;
        border-radius: 8px;
        overflow: hidden;
      }

      @media (max-width: 768px) {
        .reportes-container {
          padding: 16px;
        }

        .filters-grid {
          grid-template-columns: 1fr;
        }

        .filter-actions {
          flex-direction: column;
        }

        .summary-cards {
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }

        .summary-card {
          padding: 16px;
        }
      }
    `,
  ],
})
export class ReportesComponent implements OnInit {
  filterForm: FormGroup;
  clientes: ClienteResponse[] = [];
  cuentas: CuentaResponse[] = [];
  customerAccounts: CuentaResponse[] = [];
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
    private readonly movimientoService: MovimientoService,
    private readonly clienteService: ClienteService,
    private readonly cuentaService: CuentaService,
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
      clientes: this.clienteService.getAllClientes(),
      cuentas: this.cuentaService.getAllCuentas(),
    }).subscribe({
      next: ({ clientes, cuentas }) => {
        this.clientes = clientes || [];
        this.cuentas = cuentas || [];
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
      this.customerAccounts = this.cuentas.filter(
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

      this.movimientoService
        .getMovimientosByCustomerAndAccount(
          filters.customerId,
          filters.sourceAccount,
          startDate,
          endDate
        )
        .subscribe({
          next: (movimientos) => {
            this.processReportData(movimientos);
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
      this.movimientoService.getAllMovimientos().subscribe({
        next: (movimientos) => {
          let filteredMovimientos = movimientos;

          // Apply customer filter
          if (filters.customerId) {
            filteredMovimientos = filteredMovimientos.filter(
              (m) => m.customerId === filters.customerId
            );
          }

          // Apply account filter
          if (filters.sourceAccount) {
            filteredMovimientos = filteredMovimientos.filter(
              (m) => m.sourceAccount === filters.sourceAccount
            );
          }

          // Apply date filters
          if (filters.startDate) {
            const startDate = new Date(filters.startDate);
            filteredMovimientos = filteredMovimientos.filter(
              (m) => new Date(m.createdAt || '') >= startDate
            );
          }

          if (filters.endDate) {
            const endDate = new Date(filters.endDate + 'T23:59:59');
            filteredMovimientos = filteredMovimientos.filter(
              (m) => new Date(m.createdAt || '') <= endDate
            );
          }

          this.processReportData(filteredMovimientos);
        },
        error: (error) => {
          this.notificationService.showError('Error al cargar los movimientos');
          console.error('Error loading movimientos:', error);
        },
      });
    }
  }

  private processReportData(movimientos: MovimientoResponse[]): void {
    this.reportData = movimientos.map((movimiento) => {
      const cliente = this.clientes.find((c) => c.id === movimiento.customerId);
      const cuenta = this.cuentas.find(
        (c) => c.accountNumber === movimiento.sourceAccount
      );

      return {
        ...movimiento,
        clientName: cliente ? cliente.party.name : 'Cliente no encontrado',
        accountType: cuenta ? cuenta.accountType : 'N/A',
        formattedAmount: CurrencyUtils.formatCurrency(movimiento.amount),
        formattedInitialBalance: CurrencyUtils.formatCurrency(
          movimiento.initialBalance || 0
        ),
        formattedAvailableBalance: CurrencyUtils.formatCurrency(
          movimiento.availableBalance || 0
        ),
        formattedDate: DateUtils.formatDateTime(movimiento.createdAt || ''),
        transactionType: movimiento.amount > 0 ? 'Depósito' : 'Retiro',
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
      const cliente = filters.customerId
        ? this.clientes.find((c) => c.id === filters.customerId) || null
        : null;
      const cuenta = filters.sourceAccount
        ? this.cuentas.find((c) => c.accountNumber === filters.sourceAccount) ||
          null
        : null;

      const htmlContent = this.generatePDFContent(cliente, cuenta, filters);
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
    }
  }

  private generatePDFContent(
    cliente: ClienteResponse | null,
    cuenta: CuentaResponse | null,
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
              cliente
                ? `<p><strong>Cliente:</strong> ${cliente.party.name}</p>`
                : ''
            }
            ${
              cuenta
                ? `<p><strong>Cuenta:</strong> ${cuenta.accountNumber}</p>`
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
