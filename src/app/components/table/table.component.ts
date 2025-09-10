import {
  Component,
  Input,
  Output,
  EventEmitter,
  TemplateRef,
  ContentChild,
  OnInit,
  OnChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
}

export interface TableAction {
  label: string;
  icon?: string;
  variant?: 'primary' | 'secondary' | 'success' | 'danger';
  action: (item: any) => void;
}

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './table.component.html',
  styleUrls: ['./table.component.scss'],
})
export class TableComponent implements OnInit, OnChanges {
  @Input() data: any[] = [];
  @Input() columns: TableColumn[] = [];
  @Input() actions: TableAction[] = [];
  @Input() searchable = true;
  @Input() selectedItems: any[] = [];
  @ContentChild('customTemplate') customTemplate!: TemplateRef<any>;
  @Output() selectionChange = new EventEmitter<any[]>();

  searchTerm = '';
  sortColumn = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  filteredData: any[] = [];

  ngOnInit(): void {
    this.filteredData = [...this.data];
  }

  ngOnChanges(): void {
    this.applyFilters();
  }

  get totalColumns(): number {
    return this.columns.length + (this.actions?.length ? 1 : 0);
  }

  onSearch(): void {
    this.applyFilters();
  }

  onSort(column: TableColumn): void {
    if (!column.sortable) return;

    if (this.sortColumn === column.key) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column.key;
      this.sortDirection = 'asc';
    }

    this.applyFilters();
  }

  private applyFilters(): void {
    let result = [...this.data];

    // Apply search filter
    if (this.searchTerm) {
      result = result.filter((item) =>
        this.columns.some((column) => {
          const value = this.getNestedProperty(item, column.key);
          return value
            ?.toString()
            .toLowerCase()
            .includes(this.searchTerm.toLowerCase());
        })
      );
    }

    // Apply sorting
    if (this.sortColumn) {
      result.sort((a, b) => {
        const aValue = this.getNestedProperty(a, this.sortColumn);
        const bValue = this.getNestedProperty(b, this.sortColumn);

        if (aValue < bValue) return this.sortDirection === 'asc' ? -1 : 1;
        if (aValue > bValue) return this.sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    this.filteredData = result;
  }

  getNestedProperty(obj: any, path: string): any {
    return path.split('.').reduce((o, p) => o?.[p], obj);
  }

  isSelected(item: any): boolean {
    return this.selectedItems.includes(item);
  }

  trackByFn(index: number, item: any): any {
    return item.id || index;
  }
}
