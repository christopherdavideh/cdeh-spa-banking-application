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
  CuentaService,
  NotificationService,
  ClienteService,
} from '../../services';
import { Cuenta, ClienteResponse } from '../../interface';
import { InputComponent } from '../../components/input/input.component';
import { ButtonComponent } from '../../components/button/button.component';

@Component({
  selector: 'app-cuenta-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InputComponent, ButtonComponent],
  templateUrl: './account-form.component.html',
  styleUrls: ['./account-form.component.scss'],
})
export class CuentaFormComponent implements OnInit {
  cuentaForm: FormGroup;
  clientes: ClienteResponse[] = [];
  isEditMode = false;
  isSubmitting = false;
  cuentaId: string | null = null;

  constructor(
    private readonly fb: FormBuilder,
    private readonly cuentaService: CuentaService,
    private readonly clienteService: ClienteService,
    private readonly notificationService: NotificationService,
    private readonly router: Router,
    private readonly route: ActivatedRoute
  ) {
    this.cuentaForm = this.createForm();
  }

  ngOnInit(): void {
    this.cuentaId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.cuentaId;

    this.loadClientes();

    if (this.isEditMode && this.cuentaId) {
      this.loadCuenta(this.cuentaId);
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      customerId: ['', Validators.required],
      accountType: ['', Validators.required],
      initialBalance: [0, [Validators.required, Validators.min(0)]],
      accountStatus: [true],
    });
  }

  private loadClientes(): void {
    this.clienteService.getAllClientes().subscribe({
      next: (clientes) => {
        this.clientes = clientes.filter((c) => c.customer.status);
      },
      error: (error) => {
        this.notificationService.showError('Error al cargar los clientes');
        console.error('Error loading clientes:', error);
      },
    });
  }

  private loadCuenta(id: string): void {
    this.cuentaService.getCuentaById(id).subscribe({
      next: (cuenta) => {
        this.cuentaForm.patchValue({
          customerId: cuenta.customerId,
          accountType: cuenta.accountType,
          initialBalance: cuenta.initialBalance,
          accountStatus: cuenta.accountStatus,
        });
      },
      error: (error) => {
        this.notificationService.showError('Error al cargar la cuenta');
        console.error('Error loading cuenta:', error);
        this.goBack();
      },
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.cuentaForm.get(fieldName);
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
    if (this.cuentaForm.valid) {
      this.isSubmitting = true;
      const formValue = this.cuentaForm.value;

      const cuentaData: Cuenta = {
        customerId: formValue.customerId,
        accountType: formValue.accountType,
        initialBalance: formValue.initialBalance,
        accountStatus: formValue.accountStatus,
      };

      const operation =
        this.isEditMode && this.cuentaId
          ? this.cuentaService.updateCuenta(this.cuentaId, cuentaData)
          : this.cuentaService.createCuenta(cuentaData);

      operation.subscribe({
        next: () => {
          const message = this.isEditMode
            ? 'Cuenta actualizada exitosamente'
            : 'Cuenta creada exitosamente';
          this.notificationService.showSuccess(message);
          this.goBack();
        },
        error: (error) => {
          this.notificationService.showError('Error al guardar la cuenta');
          console.error('Error saving cuenta:', error);
          this.isSubmitting = false;
        },
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/cuentas']);
  }
}
