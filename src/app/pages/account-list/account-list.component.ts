import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AccountService, NotificationService } from '../../services';
import { AccountResponse } from '../../interface';
import {
  TableComponent,
  TableColumn,
  TableAction,
} from '../../components/table/table.component';
import { ButtonComponent } from '../../components/button/button.component';
import { CurrencyUtils } from '../../utils';

@Component({
  selector: 'app-account-list',
  standalone: true,
  imports: [CommonModule, TableComponent, ButtonComponent],
  templateUrl: './account-list.component.html',
  styleUrls: ['./account-list.component.scss'],
})
export class AccountListComponent implements OnInit {
  accounts: AccountResponse[] = [];
  cuentasWithClientData: any[] = [];

  columns: TableColumn[] = [
    { key: 'accountNumber', label: 'Número de Cuenta', sortable: true },
    { key: 'customerName', label: 'Cliente', sortable: true },
    { key: 'accountType', label: 'Tipo', sortable: true },
    { key: 'formattedBalance', label: 'Saldo', sortable: true },
    { key: 'accountStatusText', label: 'Estado', sortable: true },
  ];

  actions: TableAction[] = [
    {
      label: 'Ver',
      variant: 'primary',
      action: (accountData) => this.viewAccount(accountData),
    },
    {
      label: 'Editar',
      variant: 'secondary',
      action: (accountData) => this.editAccount(accountData),
    },
    {
      label: 'Eliminar',
      variant: 'danger',
      action: (accountData) => this.deleteAccount(accountData),
    },
  ];

  constructor(
    private readonly accountService: AccountService,
    private readonly notificationService: NotificationService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  private loadData(): void {
    this.accountService.getAllAccounts().subscribe({
      next: (accounts) => {
        this.accounts = accounts || [];
        this.processCuentasData();
      },
      error: (error) => {
        this.notificationService.showError('Error al cargar los datos');
      },
    });
  }

  private processCuentasData(): void {
    this.cuentasWithClientData = this.accounts.map((account) => {
      const processedAccount = {
        ...account,
        formattedBalance: CurrencyUtils.formatCurrency(account.initialBalance),
        accountStatusText: account.accountStatus ? 'Activa' : 'Inactiva',
      };
      return processedAccount;
    });
  }

  navigateToCreate(): void {
    this.router.navigate(['/accounts/create']);
  }

  viewAccount(accountData: any): void {
    this.router.navigate(['/accounts', accountData.accountId]);
  }

  editAccount(accountData: any): void {
    this.router.navigate(['/accounts', accountData.accountId, 'edit']);
  }

  deleteAccount(accountData: any): void {
    if (
      confirm(
        `¿Está seguro de que desea eliminar la cuenta ${accountData.accountNumber}?`
      )
    ) {
      this.accountService.deleteAccount(accountData.accountId).subscribe({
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
