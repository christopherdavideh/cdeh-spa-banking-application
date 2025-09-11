import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CustomerService, NotificationService } from '../../services';
import { ClientRequest } from '../../interface';
import { ValidationUtils } from '../../utils';
import { InputComponent } from '../../components/input/input.component';
import { ButtonComponent } from '../../components/button/button.component';

@Component({
  selector: 'app-customer-form',
  standalone: true,
  templateUrl: './customer-form.component.html',
  imports: [CommonModule, ReactiveFormsModule, InputComponent, ButtonComponent],
  styleUrls: ['./customer-form.component.scss'],
})
export class CustomerFormComponent implements OnInit {
  customerForm: FormGroup;
  isEditMode = false;
  isSubmitting = false;
  customerId: string | null = null;

  constructor(
    private readonly fb: FormBuilder,
    private readonly customerService: CustomerService,
    private readonly notificationService: NotificationService,
    private readonly router: Router,
    private readonly route: ActivatedRoute
  ) {
    this.customerForm = this.createForm();
  }

  ngOnInit(): void {
    this.customerId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.customerId;

    if (this.isEditMode && this.customerId) {
      this.loadCustomer(this.customerId);
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      identification: ['', [Validators.required, this.identificationValidator]],
      age: ['', [Validators.required, Validators.min(18), Validators.max(100)]],
      gender: ['', Validators.required],
      phone: ['', [Validators.required, this.phoneValidator]],
      address: ['', [Validators.required, Validators.minLength(5)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      status: [true],
    });
  }

  private identificationValidator(control: any) {
    if (!control.value) return null;
    return ValidationUtils.isValidIdentification(control.value)
      ? null
      : { invalidIdentification: true };
  }

  private phoneValidator(control: any) {
    if (!control.value) return null;
    return ValidationUtils.isPhone(control.value)
      ? null
      : { invalidPhone: true };
  }

  private loadCustomer(id: string): void {
    this.customerService.getCustomerById(id).subscribe({
      next: (customer) => {
        this.customerForm.patchValue({
          name: customer.party.name,
          identification: customer.party.identification,
          age: customer.party.age,
          gender: customer.party.gender,
          phone: customer.party.phone,
          address: customer.party.address,
          password: customer.password,
          status: customer.status,
        });
      },
      error: (error) => {
        this.notificationService.showError(
          error.message || 'Error al cargar el cliente'
        );
        console.error('Error loading customer:', error);
        this.goBack();
      },
    });
  }

  getFieldError(fieldName: string): string | null {
    const field = this.customerForm.get(fieldName);
    if (field && field.errors && field.touched) {
      if (field.errors['required']) {
        return 'Este campo es requerido';
      }
      if (field.errors['minlength']) {
        return `Mínimo ${field.errors['minlength'].requiredLength} caracteres`;
      }
      if (field.errors['min']) {
        return `El valor mínimo es ${field.errors['min'].min}`;
      }
      if (field.errors['max']) {
        return `El valor máximo es ${field.errors['max'].max}`;
      }
      if (field.errors['invalidIdentification']) {
        return 'Identificación inválida';
      }
      if (field.errors['invalidPhone']) {
        return 'Teléfono inválido';
      }
    }
    return '';
  }

  onSubmit(): void {
    if (this.customerForm.valid) {
      this.isSubmitting = true;
      const formValue = this.customerForm.value;

      const customerData: ClientRequest = {
        party: {
          name: formValue.name,
          identification: formValue.identification,
          age: formValue.age,
          gender: formValue.gender,
          phone: formValue.phone,
          address: formValue.address,
        },
        customer: {
          password: formValue.password,
          status: formValue.status,
        },
      };

      const request$ =
        this.isEditMode && this.customerId
          ? this.customerService.updateCustomer(this.customerId, customerData)
          : this.customerService.createCustomer(customerData);

      request$.subscribe({
        next: () => {
          const message = this.isEditMode
            ? 'Cliente actualizado exitosamente'
            : 'Cliente creado exitosamente';
          this.notificationService.showSuccess(message);
          this.goBack();
        },
        error: (error) => {
          this.notificationService.showError(
            `Error al guardar el cliente: ${
              error.error.message || error.message
            }`
          );
          console.error('Error saving customer:', error.error);
          this.isSubmitting = false;
        },
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/customers']);
  }
}
