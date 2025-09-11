import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import {
  AccountService,
  NotificationService,
  CustomerService,
} from '../../services';
import { AccountRequest, ClientResponse } from '../../interface';
import { InputComponent } from '../../components/input/input.component';
import { ButtonComponent } from '../../components/button/button.component';

@Component({
  selector: 'app-account-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InputComponent, ButtonComponent],
  templateUrl: './account-form.component.html',
  styleUrls: ['./account-form.component.scss'],
})
export class AccountFormComponent implements OnInit {
  accountForm: FormGroup;
  customers: ClientResponse[] = [];
  isEditMode = false;
  isSubmitting = false;
  accountId: string | null = null;

  constructor(
    private readonly fb: FormBuilder,
    private readonly accountService: AccountService,
    private readonly customerService: CustomerService,
    private readonly notificationService: NotificationService,
    private readonly router: Router,
    private readonly route: ActivatedRoute
  ) {
    this.accountForm = this.createForm();
  }

  ngOnInit(): void {
    this.accountId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.accountId;

    this.loadCustomers();

    if (this.isEditMode && this.accountId) {
      this.loadAccount(this.accountId);
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      customerId: ['', Validators.required],
      accountType: ['', Validators.required],
      accountNumber: [''],
      initialBalance: [0, [Validators.required, Validators.min(0)]],
      accountStatus: [true],
    });
  }

  private loadCustomers(): void {
    this.customerService.getAllCustomers().subscribe({
      next: (customers) => {
        this.customers = customers.filter((c) => c.status);
      },
      error: (error) => {
        this.notificationService.showError(
          `Error al cargar los clientes: ${
            error.error.message || error.message
          }`
        );
      },
    });
  }

  private loadAccount(id: string): void {
    this.accountService.getAccountById(id).subscribe({
      next: (account) => {
        this.accountForm.patchValue({
          customerId: account.customerId,
          accountNumber: account.accountNumber,
          accountType: account.accountType,
          initialBalance: account.initialBalance,
          accountStatus: account.accountStatus,
        });
      },
      error: (error) => {
        this.notificationService.showError(
          `Error al cargar la cuenta: ${error.error.message || error.message}`
        );
        this.goBack();
      },
    });
  }

  getFieldError(fieldName: string): string | null {
    const field = this.accountForm.get(fieldName);
    if (field && field.errors && field.touched) {
      if (field.errors['required']) {
        return 'Este campo es requerido';
      }
      if (field.errors['min']) {
        return `El valor mínimo es ${field.errors['min'].min}`;
      }
    }
    return '';
  }

  onSubmit(): void {
    if (this.accountForm.valid) {
      this.isSubmitting = true;
      const formValue = this.accountForm.value;

      const accountData: AccountRequest = {
        customerId: formValue.customerId,
        accountNumber: this.isEditMode ? formValue.accountNumber : undefined,
        accountType: formValue.accountType,
        initialBalance: formValue.initialBalance,
        accountStatus: formValue.accountStatus,
      };
      const operation =
        this.isEditMode && this.accountId
          ? this.accountService.updateAccount(this.accountId, accountData)
          : this.accountService.createAccount(accountData);

      operation.subscribe({
        next: () => {
          const message = this.isEditMode
            ? 'Cuenta actualizada exitosamente'
            : 'Cuenta creada exitosamente';
          this.notificationService.showSuccess(message);
          this.goBack();
        },
        error: (error) => {
          this.notificationService.showError(
            `Error al guardar la cuenta: ${
              error.error.message || error.message
            }`
          );
          this.isSubmitting = false;
        },
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/accounts']);
  }
}
