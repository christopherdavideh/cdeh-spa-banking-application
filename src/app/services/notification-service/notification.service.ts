import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private readonly notificationSubject = new BehaviorSubject<{
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
  } | null>(null);
  notification$ = this.notificationSubject.asObservable();

  showSuccess(message: string): void {
    this.notificationSubject.next({ message, type: 'success' });
    this.clearAfterDelay();
  }

  showError(message: string): void {
    this.notificationSubject.next({ message, type: 'error' });
    this.clearAfterDelay();
  }

  showWarning(message: string): void {
    this.notificationSubject.next({ message, type: 'warning' });
    this.clearAfterDelay();
  }

  showInfo(message: string): void {
    this.notificationSubject.next({ message, type: 'info' });
    this.clearAfterDelay();
  }

  clear(): void {
    this.notificationSubject.next(null);
  }

  private clearAfterDelay(): void {
    setTimeout(() => this.clear(), 5000);
  }
}
