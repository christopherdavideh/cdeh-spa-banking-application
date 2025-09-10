import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { NotificationService } from '../../services';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notification.component.html',
  styleUrls: ['./notification.component.scss'],
})
export class NotificationComponent implements OnInit, OnDestroy {
  notification: {
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
  } | null = null;
  private subscription: Subscription = new Subscription();

  constructor(private readonly notificationService: NotificationService) {}

  ngOnInit(): void {
    this.subscription = this.notificationService.notification$.subscribe(
      (notification) => (this.notification = notification)
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  get notificationClasses(): string {
    return this.notification ? this.notification.type : '';
  }

  getIcon(): string {
    if (!this.notification) return '';

    switch (this.notification.type) {
      case 'success':
        return '✓';
      case 'error':
        return '✗';
      case 'warning':
        return '⚠';
      case 'info':
        return 'ℹ';
      default:
        return '';
    }
  }

  close(): void {
    this.notificationService.clear();
  }
}
