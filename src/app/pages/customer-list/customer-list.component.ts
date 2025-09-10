import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ClienteService, NotificationService } from '../../services';
import { ClienteResponse } from '../../interface';
import {
  TableComponent,
  TableColumn,
  TableAction,
} from '../../components/table/table.component';
import { ButtonComponent } from '../../components/button/button.component';

@Component({
  selector: 'app-cliente-list',
  standalone: true,
  imports: [CommonModule, TableComponent, ButtonComponent],
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.scss'],
})
export class ClienteListComponent implements OnInit {
  clientes: ClienteResponse[] = [];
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
      action: (cliente) => this.viewCliente(cliente),
    },
    {
      label: 'Editar',
      variant: 'secondary',
      action: (cliente) => this.editCliente(cliente),
    },
    {
      label: 'Eliminar',
      variant: 'danger',
      action: (cliente) => this.deleteCliente(cliente),
    },
  ];

  constructor(
    private readonly clienteService: ClienteService,
    private readonly notificationService: NotificationService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.loadClientes();
  }

  private loadClientes(): void {
    this.clienteService.getAllClientes().subscribe({
      next: (clientes) => {
        this.clientes = clientes;
      },
      error: (error) => {
        this.notificationService.showError('Error al cargar los clientes');
        console.error('Error loading clientes:', error);
      },
    });
  }

  navigateToCreate(): void {
    this.router.navigate(['/clientes/crear']);
  }

  viewCliente(cliente: ClienteResponse): void {
    this.router.navigate(['/clientes', cliente.id]);
  }

  editCliente(cliente: ClienteResponse): void {
    this.router.navigate(['/clientes', cliente.id, 'editar']);
  }

  deleteCliente(cliente: ClienteResponse): void {
    if (
      confirm(
        `¿Está seguro de que desea eliminar al cliente ${cliente.party.name}?`
      )
    ) {
      this.clienteService.deleteCliente(cliente.id).subscribe({
        next: () => {
          this.notificationService.showSuccess(
            'Cliente eliminado exitosamente'
          );
          this.loadClientes();
        },
        error: (error) => {
          this.notificationService.showError('Error al eliminar el cliente');
          console.error('Error deleting cliente:', error);
        },
      });
    }
  }
}
