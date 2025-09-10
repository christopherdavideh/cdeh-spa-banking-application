import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ClienteService, NotificationService } from '../../services';
import { Cliente } from '../../interface';
import { ValidationUtils } from '../../utils';
import { InputComponent } from '../../components/input/input.component';
import { ButtonComponent } from '../../components/button/button.component';

@Component({
  selector: 'app-cliente-form',
  standalone: true,
  templateUrl: './customer-form.component.html',
  imports: [CommonModule, ReactiveFormsModule, InputComponent, ButtonComponent],
  styleUrls: ['./customer-form.component.scss'],
})
export class ClienteFormComponent implements OnInit {
  clienteForm: FormGroup;
  isEditMode = false;
  isSubmitting = false;
  clienteId: string | null = null;

  constructor(
    private readonly fb: FormBuilder,
    private readonly clienteService: ClienteService,
    private readonly notificationService: NotificationService,
    private readonly router: Router,
    private readonly route: ActivatedRoute
  ) {
    this.clienteForm = this.createForm();
  }

  ngOnInit(): void {
    this.clienteId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.clienteId;

    if (this.isEditMode && this.clienteId) {
      this.loadCliente(this.clienteId);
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

  private loadCliente(id: string): void {
    this.clienteService.getClienteById(id).subscribe({
      next: (cliente) => {
        this.clienteForm.patchValue({
          name: cliente.party.name,
          identification: cliente.party.identification,
          age: cliente.party.age,
          gender: cliente.party.gender,
          phone: cliente.party.phone,
          address: cliente.party.address,
          password: cliente.customer.password,
          status: cliente.customer.status,
        });
      },
      error: (error) => {
        this.notificationService.showError('Error al cargar el cliente');
        console.error('Error loading cliente:', error);
        this.goBack();
      },
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.clienteForm.get(fieldName);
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
    if (this.clienteForm.valid) {
      this.isSubmitting = true;
      const formValue = this.clienteForm.value;

      const clienteData: Cliente = {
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

      const operation =
        this.isEditMode && this.clienteId
          ? this.clienteService.updateCliente(this.clienteId, clienteData)
          : this.clienteService.createCliente(clienteData);

      operation.subscribe({
        next: () => {
          const message = this.isEditMode
            ? 'Cliente actualizado exitosamente'
            : 'Cliente creado exitosamente';
          this.notificationService.showSuccess(message);
          this.goBack();
        },
        error: (error) => {
          this.notificationService.showError('Error al guardar el cliente');
          console.error('Error saving cliente:', error);
          this.isSubmitting = false;
        },
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/clientes']);
  }
}
