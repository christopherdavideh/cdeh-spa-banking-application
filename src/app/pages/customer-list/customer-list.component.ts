import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CustomerService, NotificationService } from '../../services';
import { ClientResponse } from '../../interface';
import {
  TableComponent,
  TableColumn,
  TableAction,
} from '../../components/table/table.component';
import { ButtonComponent } from '../../components/button/button.component';

@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [CommonModule, TableComponent, ButtonComponent],
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.scss'],
})
export class CustomerListComponent implements OnInit {
  customers: ClientResponse[] = [];
  columns: TableColumn[] = [
    { key: 'party.name', label: 'Nombre', sortable: true },
    { key: 'party.identification', label: 'Identificación', sortable: true },
    { key: 'party.phone', label: 'Teléfono' },
    { key: 'party.address', label: 'Dirección' },
    { key: 'customer.status', label: 'Estado', sortable: true },
  ];

  actions: TableAction[] = [
    {
      label: 'Ver',
      variant: 'primary',
      action: (customer) => this.viewCustomer(customer),
    },
    {
      label: 'Editar',
      variant: 'secondary',
      action: (customer) => this.editCustomer(customer),
    },
    {
      label: 'Eliminar',
      variant: 'danger',
      action: (customer) => this.deleteCustomer(customer),
    },
  ];

  constructor(
    private readonly customerService: CustomerService,
    private readonly notificationService: NotificationService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.loadCustomers();
  }

  private loadCustomers(): void {
    this.customerService.getAllCustomers().subscribe({
      next: (customers) => {
        this.customers = customers;
      },
      error: (error) => {
        this.notificationService.showError('Error al cargar los clientes');
        console.error('Error loading customers:', error);
      },
    });
  }

  navigateToCreate(): void {
    this.router.navigate(['/customers/create']);
  }

  viewCustomer(customer: ClientResponse): void {
    this.router.navigate(['/customers', customer.id]);
  }

  editCustomer(customer: ClientResponse): void {
    this.router.navigate(['/customers', customer.id, 'edit']);
  }

  deleteCustomer(customer: ClientResponse): void {
    if (
      confirm(
        `¿Está seguro de que desea eliminar al cliente ${customer.party.name}?`
      )
    ) {
      this.customerService.deleteCustomer(customer.id).subscribe({
        next: () => {
          this.notificationService.showSuccess(
            'Cliente eliminado exitosamente'
          );
          this.loadCustomers();
        },
        error: (error) => {
          this.notificationService.showError('Error al eliminar el cliente');
          console.error('Error deleting customer:', error);
        },
      });
    }
  }
}
