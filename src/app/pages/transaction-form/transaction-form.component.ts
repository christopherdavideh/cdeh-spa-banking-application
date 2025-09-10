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
  MovimientoService,
  NotificationService,
  ClienteService,
  CuentaService,
} from '../../services';
import {
  MovimientoRequest,
  Movimiento,
  ClienteResponse,
  CuentaResponse,
} from '../../interface';
import { InputComponent } from '../../components/input/input.component';
import { ButtonComponent } from '../../components/button/button.component';

@Component({
  selector: 'app-movimiento-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InputComponent, ButtonComponent],
  templateUrl: './transaction-form.component.html',
  styleUrls: ['./transaction-form.component.scss'],
})
export class MovimientoFormComponent implements OnInit {
  movimientoForm: FormGroup;
  clientes: ClienteResponse[] = [];
  cuentas: CuentaResponse[] = [];
  customerAccounts: CuentaResponse[] = [];
  selectedAccount: CuentaResponse | null = null;
  isEditMode = false;
  isSubmitting = false;
  movimientoId: string | null = null;

  constructor(
    private readonly fb: FormBuilder,
    private readonly movimientoService: MovimientoService,
    private readonly clienteService: ClienteService,
    private readonly cuentaService: CuentaService,
    private readonly notificationService: NotificationService,
    private readonly router: Router,
    private readonly route: ActivatedRoute
  ) {
    this.movimientoForm = this.createForm();
  }

  ngOnInit(): void {
    this.movimientoId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.movimientoId;

    this.loadInitialData();

    if (this.isEditMode && this.movimientoId) {
      this.loadMovimiento(this.movimientoId);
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
      clientes: this.clienteService.getAllClientes(),
      cuentas: this.cuentaService.getAllCuentas(),
    }).subscribe({
      next: ({ clientes, cuentas }) => {
        this.clientes = clientes.filter((c) => c.customer.status);
        this.cuentas = cuentas.filter((c) => c.accountStatus);
      },
      error: (error) => {
        this.notificationService.showError('Error al cargar los datos');
        console.error('Error loading data:', error);
      },
    });
  }

  private loadMovimiento(id: string): void {
    this.movimientoService.getMovimientoById(id).subscribe({
      next: (movimiento) => {
        this.movimientoForm.patchValue({
          customerId: movimiento.customerId,
          sourceAccount: movimiento.sourceAccount,
          amount: movimiento.amount,
          transactionStatus: movimiento.transactionStatus,
        });
        this.onCustomerChange();
      },
      error: (error) => {
        this.notificationService.showError('Error al cargar el movimiento');
        console.error('Error loading movimiento:', error);
        this.goBack();
      },
    });
  }

  onCustomerChange(): void {
    const customerId = this.movimientoForm.get('customerId')?.value;
    if (customerId) {
      this.customerAccounts = this.cuentas.filter(
        (c) => c.customerId === customerId
      );

      // Clear account selection if customer changes
      const currentAccount = this.movimientoForm.get('sourceAccount')?.value;
      if (
        currentAccount &&
        !this.customerAccounts.find((a) => a.accountNumber === currentAccount)
      ) {
        this.movimientoForm.get('sourceAccount')?.setValue('');
      }
    } else {
      this.customerAccounts = [];
      this.movimientoForm.get('sourceAccount')?.setValue('');
    }
    this.updateSelectedAccount();
  }

  private updateSelectedAccount(): void {
    const accountNumber = this.movimientoForm.get('sourceAccount')?.value;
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
    const field = this.movimientoForm.get(fieldName);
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
    if (this.movimientoForm.valid) {
      this.isSubmitting = true;
      const formValue = this.movimientoForm.value;

      if (this.isEditMode) {
        const movimientoData: Movimiento = {
          customerId: formValue.customerId,
          sourceAccount: formValue.sourceAccount,
          amount: parseFloat(formValue.amount),
          transactionStatus: formValue.transactionStatus,
        };

        this.movimientoService
          .updateMovimiento(this.movimientoId!, movimientoData)
          .subscribe({
            next: () => {
              this.notificationService.showSuccess(
                'Movimiento actualizado exitosamente'
              );
              this.goBack();
            },
            error: (error) => {
              this.notificationService.showError(
                'Error al actualizar el movimiento'
              );
              console.error('Error updating movimiento:', error);
              this.isSubmitting = false;
            },
          });
      } else {
        const movimientoRequest: MovimientoRequest = {
          customerId: formValue.customerId,
          sourceAccount: formValue.sourceAccount,
          amount: parseFloat(formValue.amount),
        };

        this.movimientoService.createMovimiento(movimientoRequest).subscribe({
          next: () => {
            this.notificationService.showSuccess(
              'Movimiento creado exitosamente'
            );
            this.goBack();
          },
          error: (error) => {
            this.notificationService.showError('Error al crear el movimiento');
            console.error('Error creating movimiento:', error);
            this.isSubmitting = false;
          },
        });
      }
    }
  }

  goBack(): void {
    this.router.navigate(['/movimientos']);
  }
}
