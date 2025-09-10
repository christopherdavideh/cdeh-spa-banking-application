import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

export interface SidebarItem {
  label: string;
  route?: string;
  icon?: string;
  active?: boolean;
  children?: SidebarItem[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent {
  @Input() items: SidebarItem[] = [];
  @Input() collapsed = false;
  @Input() collapsible = true;
  @Output() itemClick = new EventEmitter<SidebarItem>();
  @Output() toggleChange = new EventEmitter<boolean>();

  get sidebarClasses(): string {
    const classes = ['sidebar'];
    classes.push(this.collapsed ? 'collapsed' : 'expanded');
    return classes.join(' ');
  }

  toggle(): void {
    this.collapsed = !this.collapsed;
    this.toggleChange.emit(this.collapsed);
  }

  onItemClick(item: SidebarItem): void {
    this.itemClick.emit(item);
  }
}
