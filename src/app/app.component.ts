import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import {
  SidebarComponent,
  SidebarItem,
} from './components/sidebar/sidebar.component';
import { NotificationComponent } from './components/notification/notification.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    SidebarComponent,
    NotificationComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  title = 'cdeh-spa-banking-application';
  sidebarCollapsed = false;

  sidebarItems: SidebarItem[] = [
    {
      label: 'Dashboard',
      route: '/dashboard',
      icon: '📊',
    },
    {
      label: 'Clientes',
      route: '/customers',
      icon: '👥',
    },
    {
      label: 'Cuentas',
      route: '/accounts',
      icon: '💳',
    },
    {
      label: 'Transacciones',
      route: '/transactions',
      icon: '💸',
    },
    {
      label: 'Reportes',
      route: '/reports',
      icon: '📋',
    },
  ];

  onSidebarToggle(collapsed: boolean): void {
    this.sidebarCollapsed = collapsed;
  }
}
