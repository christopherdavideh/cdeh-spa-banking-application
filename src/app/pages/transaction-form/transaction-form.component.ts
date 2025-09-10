import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';
import {
  TransactionService,
  NotificationService,
  CustomerService,
  AccountService,
} from '../../services';
import {
  TransactionRequest,
  TransactionResponse,
  CreateTransactionRequest,
  ClientResponse,
  AccountResponse,
} from '../../interface';
import { InputComponent } from '../../components/input/input.component';
import { ButtonComponent } from '../../components/button/button.component';

@Component({
  selector: 'app-transaction-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InputComponent, ButtonComponent],
  templateUrl: './transaction-form.component.html',
  styleUrls: ['./transaction-form.component.scss'],
})
export class TransactionFormComponent implements OnInit {
  transactionForm: FormGroup;
  customers: ClientResponse[] = [];
  accounts: AccountResponse[] = [];
  customerAccounts: AccountResponse[] = [];
  selectedAccount: AccountResponse | null = null;
  transactionTypes = ['DEPOSITO', 'RETIRO'];
  isSubmitting = false;
  isEditMode = false;
  transactionId: string | null = null;

  constructor(
    private readonly fb: FormBuilder,
    private readonly transactionService: TransactionService,
    private readonly customerService: CustomerService,
    private readonly accountService: AccountService,
    private readonly notificationService: NotificationService,
    private readonly router: Router,
    private readonly route: ActivatedRoute
  ) {
    this.transactionForm = this.createForm();
  }

  ngOnInit(): void {
    this.transactionId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.transactionId;

    this.loadInitialData();

    if (this.isEditMode && this.transactionId) {
      this.loadTransaction(this.transactionId);
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      customerId: ['', Validators.required],
      sourceAccount: ['', Validators.required],
      amount: [
        '',
        [Validators.required, Validators.pattern(/^-?\d+(\.\d{1,2})?$/)],
      ],
      transactionStatus: [true],
    });
  }

  private loadInitialData(): void {
    forkJoin({
      customers: this.customerService.getAllCustomers(),
      accounts: this.accountService.getAllAccounts(),
    }).subscribe({
      next: ({ customers, accounts }) => {
        this.customers = customers.filter((c) => c.customer.status);
        this.accounts = accounts.filter((c) => c.accountStatus);
      },
      error: (error) => {
        this.notificationService.showError('Error al cargar los datos');
        console.error('Error loading data:', error);
      },
    });
  }

  private loadTransaction(id: string): void {
    this.transactionService.getTransactionById(id).subscribe({
      next: (transaction) => {
        this.transactionForm.patchValue({
          customerId: transaction.customerId,
          sourceAccount: transaction.sourceAccount,
          amount: transaction.amount,
          transactionStatus: transaction.transactionStatus,
        });
        this.onCustomerChange();
      },
      error: (error) => {
        this.notificationService.showError('Error al cargar la transacción');
        console.error('Error loading transaction:', error);
        this.goBack();
      },
    });
  }

  onCustomerChange(): void {
    const customerId = this.transactionForm.get('customerId')?.value;
    if (customerId) {
      this.customerAccounts = this.accounts.filter(
        (c) => c.customerId === customerId
      );

      // Clear account selection if customer changes
      const currentAccount = this.transactionForm.get('sourceAccount')?.value;
      if (
        currentAccount &&
        !this.customerAccounts.find((a) => a.accountNumber === currentAccount)
      ) {
        this.transactionForm.get('sourceAccount')?.setValue('');
      }
    } else {
      this.customerAccounts = [];
      this.transactionForm.get('sourceAccount')?.setValue('');
    }
    this.updateSelectedAccount();
  }

  private updateSelectedAccount(): void {
    const accountNumber = this.transactionForm.get('sourceAccount')?.value;
    this.selectedAccount =
      this.customerAccounts.find((a) => a.accountNumber === accountNumber) ||
      null;
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-EC', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  }

  getFieldError(fieldName: string): string {
    const field = this.transactionForm.get(fieldName);
    if (field && field.errors && field.touched) {
      if (field.errors['required']) {
        return 'Este campo es requerido';
      }
      if (field.errors['pattern']) {
        return 'Formato de monto inválido';
      }
    }
    return '';
  }

  onSubmit(): void {
    if (this.transactionForm.valid) {
      this.isSubmitting = true;
      const formValue = this.transactionForm.value;

      if (this.isEditMode) {
        const transactionData: TransactionRequest = {
          customerId: formValue.customerId,
          sourceAccount: formValue.sourceAccount,
          amount: parseFloat(formValue.amount),
          transactionStatus: formValue.transactionStatus,
        };

        this.transactionService
          .updateTransaction(this.transactionId!, transactionData)
          .subscribe({
            next: () => {
              this.notificationService.showSuccess(
                'Transacción actualizada exitosamente'
              );
              this.goBack();
            },
            error: (error) => {
              this.notificationService.showError(
                'Error al actualizar la transacción'
              );
              console.error('Error updating transaction:', error);
              this.isSubmitting = false;
            },
          });
      } else {
        const transactionRequest: CreateTransactionRequest = {
          customerId: formValue.customerId,
          sourceAccount: formValue.sourceAccount,
          amount: parseFloat(formValue.amount),
        };

        this.transactionService
          .createTransaction(transactionRequest)
          .subscribe({
            next: () => {
              this.notificationService.showSuccess(
                'Transacción creada exitosamente'
              );
              this.goBack();
            },
            error: (error) => {
              this.notificationService.showError(
                'Error al crear la transacción'
              );
              console.error('Error creating transaction:', error);
              this.isSubmitting = false;
            },
          });
      }
    }
  }

  goBack(): void {
    this.router.navigate(['/transactions']);
  }
}
