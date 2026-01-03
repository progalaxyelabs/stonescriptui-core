# Task 06: DataTable Component

## Objective

Create a reusable data table component for displaying tabular data with sorting, pagination, searching, and action buttons.

## File to Create

`src/tables/DataTable.ts`

## Dependencies

- Base `Component` class from `../Component.ts`
- New types created in this task

## Types File

Create `src/tables/types.ts`:

```typescript
/**
 * Table column configuration
 */
export interface TableColumn {
    key: string;
    label: string;
    sortable?: boolean;
    width?: string;

    // Display type
    type?: 'text' | 'number' | 'currency' | 'date' | 'boolean' | 'status' | 'actions';

    // Formatting
    format?: (value: any, row: any) => string;
    currencyCode?: string;  // Default: 'INR'
    dateFormat?: string;    // Default: 'YYYY-MM-DD'

    // Boolean/Status display
    trueLabel?: string;     // Default: 'Yes'
    falseLabel?: string;    // Default: 'No'
    statusMap?: Record<string, { label: string; class: string }>;

    // Visibility
    hidden?: boolean;
}

/**
 * Table action button configuration
 */
export interface TableAction {
    key: string;
    label: string;
    icon?: string;          // CSS class for icon (e.g., 'bi-pencil')
    className?: string;     // Button CSS class
    url?: string | ((row: any) => string);  // Link URL or URL generator
    confirm?: string;       // Confirmation message (for delete actions)
    condition?: (row: any) => boolean;  // Show action only if condition is true
}

/**
 * Table configuration
 */
export interface TableConfig {
    columns: TableColumn[];
    actions?: TableAction[];

    // Features
    pagination?: boolean;
    pageSize?: number;      // Default: 10
    pageSizeOptions?: number[];  // Default: [10, 25, 50, 100]
    searchable?: boolean;
    sortable?: boolean;     // Enable column sorting

    // Styling
    striped?: boolean;      // Default: true
    hover?: boolean;        // Default: true
    bordered?: boolean;     // Default: false
    compact?: boolean;      // Default: false

    // Empty state
    emptyMessage?: string;  // Default: 'No records found'

    // Row identification
    rowIdKey?: string;      // Default: 'id'
}

/**
 * Sort configuration
 */
export interface SortConfig {
    column: string;
    direction: 'asc' | 'desc';
}

/**
 * Pagination configuration
 */
export interface PaginationState {
    currentPage: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
}

/**
 * Table events
 */
export interface TableEvents {
    onSort?: (sort: SortConfig) => void;
    onSearch?: (term: string) => void;
    onPageChange?: (page: number) => void;
    onPageSizeChange?: (size: number) => void;
    onRowClick?: (row: any) => void;
    onAction?: (action: string, row: any) => void;
    onDelete?: (row: any, onComplete: () => void) => void;
}
```

## Template File

Create `src/tables/templates/data-table.hbs`:

```handlebars
<div class="data-table-container {{className}}">
    {{#if searchable}}
    <div class="table-toolbar">
        <div class="search-box">
            <input
                type="search"
                class="form-control search-input"
                placeholder="Search..."
                value="{{searchTerm}}"
            />
        </div>
        {{#if showPageSizeSelector}}
        <div class="page-size-selector">
            <label>Show</label>
            <select class="form-select page-size-select">
                {{#each pageSizeOptions}}
                <option value="{{this}}" {{#if (eq this ../pageSize)}}selected{{/if}}>{{this}}</option>
                {{/each}}
            </select>
            <label>entries</label>
        </div>
        {{/if}}
    </div>
    {{/if}}

    <div class="table-wrapper">
        <table class="data-table {{tableClasses}}">
            <thead>
                <tr>
                    {{#each columns}}
                    {{#unless this.hidden}}
                    <th
                        class="{{#if this.sortable}}sortable{{/if}} {{#if (eq this.key ../sortColumn)}}sorted sorted-{{../sortDirection}}{{/if}}"
                        style="{{#if this.width}}width: {{this.width}}{{/if}}"
                        data-column="{{this.key}}"
                    >
                        {{this.label}}
                        {{#if this.sortable}}
                        <span class="sort-icon"></span>
                        {{/if}}
                    </th>
                    {{/unless}}
                    {{/each}}
                    {{#if hasActions}}
                    <th class="actions-column">Actions</th>
                    {{/if}}
                </tr>
            </thead>
            <tbody>
                {{#each rows}}
                <tr data-row-id="{{this._rowId}}" class="{{#if this._rowClass}}{{this._rowClass}}{{/if}}">
                    {{#each ../columns}}
                    {{#unless this.hidden}}
                    <td class="cell-{{this.type}}">
                        {{{lookup ../this this.key}}}
                    </td>
                    {{/unless}}
                    {{/each}}
                    {{#if ../hasActions}}
                    <td class="actions-column">
                        {{#each ../actions}}
                        {{#if (shouldShowAction this ../this)}}
                        {{#if this.url}}
                        <a href="{{getActionUrl this ../this}}" class="btn btn-sm {{this.className}}">
                            {{#if this.icon}}<i class="{{this.icon}}"></i>{{/if}}
                            {{this.label}}
                        </a>
                        {{else}}
                        <button
                            type="button"
                            class="btn btn-sm {{this.className}}"
                            data-action="{{this.key}}"
                            data-row-id="{{../this._rowId}}"
                            {{#if this.confirm}}data-confirm="{{this.confirm}}"{{/if}}
                        >
                            {{#if this.icon}}<i class="{{this.icon}}"></i>{{/if}}
                            {{this.label}}
                        </button>
                        {{/if}}
                        {{/if}}
                        {{/each}}
                    </td>
                    {{/if}}
                </tr>
                {{else}}
                <tr class="empty-row">
                    <td colspan="{{totalColumns}}">{{emptyMessage}}</td>
                </tr>
                {{/each}}
            </tbody>
        </table>
    </div>

    {{#if showPagination}}
    <div class="table-footer">
        <div class="pagination-info">
            Showing {{startItem}} to {{endItem}} of {{totalItems}} entries
        </div>
        <nav class="pagination-nav">
            <ul class="pagination">
                <li class="page-item {{#unless canGoPrev}}disabled{{/unless}}">
                    <button class="page-link btn-prev" {{#unless canGoPrev}}disabled{{/unless}}>Previous</button>
                </li>
                {{#each pageNumbers}}
                <li class="page-item {{#if this.active}}active{{/if}} {{#if this.ellipsis}}disabled{{/if}}">
                    {{#if this.ellipsis}}
                    <span class="page-link">...</span>
                    {{else}}
                    <button class="page-link btn-page" data-page="{{this.page}}">{{this.page}}</button>
                    {{/if}}
                </li>
                {{/each}}
                <li class="page-item {{#unless canGoNext}}disabled{{/unless}}">
                    <button class="page-link btn-next" {{#unless canGoNext}}disabled{{/unless}}>Next</button>
                </li>
            </ul>
        </nav>
    </div>
    {{/if}}

    {{#if loading}}
    <div class="loading-overlay">
        <div class="spinner"></div>
    </div>
    {{/if}}
</div>
```

## Component Implementation

```typescript
import { Component, ComponentState } from '../Component';
import {
    TableConfig,
    TableColumn,
    TableAction,
    TableEvents,
    SortConfig,
    PaginationState
} from './types';
import Handlebars from 'handlebars';

// Register Handlebars helpers
Handlebars.registerHelper('eq', (a, b) => a === b);
Handlebars.registerHelper('lookup', (obj, key) => obj[key]);
Handlebars.registerHelper('shouldShowAction', function(action: TableAction, row: any) {
    if (action.condition) {
        return action.condition(row);
    }
    return true;
});
Handlebars.registerHelper('getActionUrl', function(action: TableAction, row: any) {
    if (typeof action.url === 'function') {
        return action.url(row);
    }
    return action.url || '#';
});

interface DataTableState extends ComponentState {
    data: any[];
    filteredData: any[];
    displayData: any[];
    searchTerm: string;
    sort: SortConfig | null;
    pagination: PaginationState;
    loading: boolean;
}

export interface DataTableOptions {
    config: TableConfig;
    data?: any[];
    events?: TableEvents;
    className?: string;
}

export class DataTable extends Component<DataTableState> {
    private tableConfig: TableConfig;
    private events: TableEvents;
    private className?: string;
    private originalData: any[] = [];

    constructor(selector: string, options: DataTableOptions) {
        const data = options.data || [];
        const pageSize = options.config.pageSize || 10;

        super(
            {
                selector,
                template: '/tables/templates/data-table.hbs'
            },
            {
                data: data,
                filteredData: data,
                displayData: data.slice(0, pageSize),
                searchTerm: '',
                sort: null,
                pagination: {
                    currentPage: 1,
                    pageSize: pageSize,
                    totalItems: data.length,
                    totalPages: Math.ceil(data.length / pageSize)
                },
                loading: false
            }
        );

        this.tableConfig = options.config;
        this.events = options.events || {};
        this.className = options.className;
        this.originalData = [...data];
    }

    /**
     * Format cell value based on column type
     */
    private formatCellValue(value: any, column: TableColumn, row: any): string {
        // Custom formatter takes precedence
        if (column.format) {
            return column.format(value, row);
        }

        // Handle null/undefined
        if (value === null || value === undefined) {
            return '-';
        }

        switch (column.type) {
            case 'number':
                return new Intl.NumberFormat('en-IN').format(value);

            case 'currency':
                return new Intl.NumberFormat('en-IN', {
                    style: 'currency',
                    currency: column.currencyCode || 'INR'
                }).format(value);

            case 'date':
                try {
                    const date = new Date(value);
                    return date.toLocaleDateString('en-IN');
                } catch {
                    return String(value);
                }

            case 'boolean':
                const trueLabel = column.trueLabel || 'Yes';
                const falseLabel = column.falseLabel || 'No';
                const boolClass = value ? 'badge-success' : 'badge-secondary';
                return `<span class="badge ${boolClass}">${value ? trueLabel : falseLabel}</span>`;

            case 'status':
                if (column.statusMap && column.statusMap[value]) {
                    const status = column.statusMap[value];
                    return `<span class="badge ${status.class}">${status.label}</span>`;
                }
                return String(value);

            default:
                return String(value);
        }
    }

    /**
     * Process data rows for display
     */
    private processRows(data: any[]): any[] {
        const rowIdKey = this.tableConfig.rowIdKey || 'id';

        return data.map((row, index) => {
            const processedRow: any = {
                ...row,
                _rowId: row[rowIdKey] || index,
                _originalRow: row
            };

            // Format each column's value
            this.tableConfig.columns.forEach(column => {
                if (column.type !== 'actions') {
                    processedRow[column.key] = this.formatCellValue(
                        row[column.key],
                        column,
                        row
                    );
                }
            });

            return processedRow;
        });
    }

    /**
     * Transform state for template rendering
     */
    protected getData(): any {
        const config = this.tableConfig;
        const { displayData, searchTerm, sort, pagination, loading } = this.state;

        // Process rows for display
        const rows = this.processRows(displayData);

        // Build table classes
        const tableClasses = [
            config.striped !== false ? 'table-striped' : '',
            config.hover !== false ? 'table-hover' : '',
            config.bordered ? 'table-bordered' : '',
            config.compact ? 'table-compact' : ''
        ].filter(Boolean).join(' ');

        // Calculate pagination display
        const startItem = pagination.totalItems === 0 ? 0 :
            (pagination.currentPage - 1) * pagination.pageSize + 1;
        const endItem = Math.min(
            pagination.currentPage * pagination.pageSize,
            pagination.totalItems
        );

        // Generate page numbers
        const pageNumbers = this.generatePageNumbers();

        // Count visible columns
        const visibleColumns = config.columns.filter(c => !c.hidden);
        const totalColumns = visibleColumns.length + (config.actions?.length ? 1 : 0);

        return {
            className: this.className || '',
            columns: config.columns,
            rows,
            actions: config.actions || [],
            hasActions: config.actions && config.actions.length > 0,
            totalColumns,

            // Table styling
            tableClasses,

            // Search
            searchable: config.searchable,
            searchTerm,

            // Sorting
            sortColumn: sort?.column,
            sortDirection: sort?.direction,

            // Pagination
            showPagination: config.pagination && pagination.totalPages > 1,
            showPageSizeSelector: config.pagination && config.pageSizeOptions,
            pageSizeOptions: config.pageSizeOptions || [10, 25, 50, 100],
            pageSize: pagination.pageSize,
            currentPage: pagination.currentPage,
            totalItems: pagination.totalItems,
            totalPages: pagination.totalPages,
            startItem,
            endItem,
            pageNumbers,
            canGoPrev: pagination.currentPage > 1,
            canGoNext: pagination.currentPage < pagination.totalPages,

            // Empty state
            emptyMessage: config.emptyMessage || 'No records found',

            // Loading
            loading
        };
    }

    /**
     * Generate page numbers for pagination
     */
    private generatePageNumbers(): Array<{ page: number; active: boolean; ellipsis?: boolean }> {
        const { currentPage, totalPages } = this.state.pagination;
        const pages: Array<{ page: number; active: boolean; ellipsis?: boolean }> = [];

        if (totalPages <= 7) {
            // Show all pages
            for (let i = 1; i <= totalPages; i++) {
                pages.push({ page: i, active: i === currentPage });
            }
        } else {
            // Show first, last, current, and neighbors with ellipsis
            pages.push({ page: 1, active: currentPage === 1 });

            if (currentPage > 3) {
                pages.push({ page: 0, active: false, ellipsis: true });
            }

            for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
                pages.push({ page: i, active: i === currentPage });
            }

            if (currentPage < totalPages - 2) {
                pages.push({ page: 0, active: false, ellipsis: true });
            }

            pages.push({ page: totalPages, active: currentPage === totalPages });
        }

        return pages;
    }

    /**
     * Bind event listeners
     */
    protected bindEvents(): void {
        // Search input
        if (this.tableConfig.searchable) {
            this.addEventListener('.search-input', 'input', (e) => {
                const target = e.target as HTMLInputElement;
                this.handleSearch(target.value);
            });
        }

        // Page size selector
        if (this.tableConfig.pagination) {
            this.addEventListener('.page-size-select', 'change', (e) => {
                const target = e.target as HTMLSelectElement;
                this.handlePageSizeChange(parseInt(target.value, 10));
            });
        }

        // Sortable columns
        this.container?.querySelectorAll('th.sortable').forEach(th => {
            const column = th.getAttribute('data-column');
            if (column) {
                this.addEventListener(`th[data-column="${column}"]`, 'click', () => {
                    this.handleSort(column);
                });
            }
        });

        // Pagination buttons
        this.addEventListener('.btn-prev', 'click', () => {
            this.goToPage(this.state.pagination.currentPage - 1);
        });

        this.addEventListener('.btn-next', 'click', () => {
            this.goToPage(this.state.pagination.currentPage + 1);
        });

        this.container?.querySelectorAll('.btn-page').forEach(btn => {
            const page = btn.getAttribute('data-page');
            if (page) {
                this.addEventListener(`.btn-page[data-page="${page}"]`, 'click', () => {
                    this.goToPage(parseInt(page, 10));
                });
            }
        });

        // Action buttons
        this.container?.querySelectorAll('[data-action]').forEach(btn => {
            const action = btn.getAttribute('data-action');
            const rowId = btn.getAttribute('data-row-id');
            const confirm = btn.getAttribute('data-confirm');

            if (action && rowId) {
                this.addEventListener(`[data-action="${action}"][data-row-id="${rowId}"]`, 'click', () => {
                    this.handleAction(action, rowId, confirm || undefined);
                });
            }
        });

        // Row click
        if (this.events.onRowClick) {
            this.container?.querySelectorAll('tbody tr:not(.empty-row)').forEach(tr => {
                const rowId = tr.getAttribute('data-row-id');
                if (rowId) {
                    this.addEventListener(`tr[data-row-id="${rowId}"]`, 'click', (e) => {
                        // Don't trigger row click if clicking action button
                        if ((e.target as HTMLElement).closest('.actions-column')) {
                            return;
                        }
                        const row = this.findRowById(rowId);
                        if (row) {
                            this.events.onRowClick?.(row);
                        }
                    });
                }
            });
        }
    }

    /**
     * Handle search
     */
    private handleSearch(term: string): void {
        const searchTerm = term.toLowerCase().trim();

        let filteredData: any[];

        if (!searchTerm) {
            filteredData = [...this.originalData];
        } else {
            filteredData = this.originalData.filter(row => {
                return this.tableConfig.columns.some(column => {
                    if (column.type === 'actions') return false;
                    const value = row[column.key];
                    if (value === null || value === undefined) return false;
                    return String(value).toLowerCase().includes(searchTerm);
                });
            });
        }

        this.updateFilteredData(filteredData, searchTerm);
        this.events.onSearch?.(term);
    }

    /**
     * Handle column sort
     */
    private handleSort(column: string): void {
        const currentSort = this.state.sort;
        let newSort: SortConfig;

        if (currentSort?.column === column) {
            // Toggle direction
            newSort = {
                column,
                direction: currentSort.direction === 'asc' ? 'desc' : 'asc'
            };
        } else {
            // New column, default to asc
            newSort = { column, direction: 'asc' };
        }

        // Sort the filtered data
        const sortedData = [...this.state.filteredData].sort((a, b) => {
            const aVal = a[column];
            const bVal = b[column];

            if (aVal === bVal) return 0;
            if (aVal === null || aVal === undefined) return 1;
            if (bVal === null || bVal === undefined) return -1;

            let comparison: number;
            if (typeof aVal === 'number' && typeof bVal === 'number') {
                comparison = aVal - bVal;
            } else {
                comparison = String(aVal).localeCompare(String(bVal));
            }

            return newSort.direction === 'asc' ? comparison : -comparison;
        });

        this.setState({
            filteredData: sortedData,
            sort: newSort,
            pagination: {
                ...this.state.pagination,
                currentPage: 1
            }
        });

        this.updateDisplayData();
        this.events.onSort?.(newSort);
    }

    /**
     * Handle page size change
     */
    private handlePageSizeChange(size: number): void {
        const totalPages = Math.ceil(this.state.filteredData.length / size);

        this.setState({
            pagination: {
                ...this.state.pagination,
                pageSize: size,
                currentPage: 1,
                totalPages
            }
        });

        this.updateDisplayData();
        this.events.onPageSizeChange?.(size);
    }

    /**
     * Handle action button click
     */
    private handleAction(action: string, rowId: string, confirmMessage?: string): void {
        const row = this.findRowById(rowId);
        if (!row) return;

        if (confirmMessage) {
            if (!confirm(confirmMessage)) {
                return;
            }
        }

        if (action === 'delete' && this.events.onDelete) {
            this.events.onDelete(row, () => {
                // Remove from data after deletion
                this.removeRow(rowId);
            });
        } else {
            this.events.onAction?.(action, row);
        }
    }

    /**
     * Find row by ID in original data
     */
    private findRowById(rowId: string): any {
        const rowIdKey = this.tableConfig.rowIdKey || 'id';
        return this.originalData.find((row, index) => {
            return String(row[rowIdKey] || index) === rowId;
        });
    }

    /**
     * Update filtered data
     */
    private updateFilteredData(filteredData: any[], searchTerm: string): void {
        const { pageSize } = this.state.pagination;
        const totalPages = Math.ceil(filteredData.length / pageSize);

        this.setState({
            filteredData,
            searchTerm,
            pagination: {
                ...this.state.pagination,
                currentPage: 1,
                totalItems: filteredData.length,
                totalPages
            }
        });

        this.updateDisplayData();
    }

    /**
     * Update display data based on pagination
     */
    private updateDisplayData(): void {
        const { currentPage, pageSize } = this.state.pagination;
        const start = (currentPage - 1) * pageSize;
        const displayData = this.state.filteredData.slice(start, start + pageSize);

        this.setState({ displayData });
    }

    /**
     * Go to specific page
     */
    goToPage(page: number): void {
        const { totalPages } = this.state.pagination;

        if (page < 1 || page > totalPages) return;

        this.setState({
            pagination: {
                ...this.state.pagination,
                currentPage: page
            }
        });

        this.updateDisplayData();
        this.events.onPageChange?.(page);
    }

    // Public API

    /**
     * Set table data
     */
    setData(data: any[]): void {
        this.originalData = [...data];
        this.handleSearch(this.state.searchTerm);
    }

    /**
     * Add a row
     */
    addRow(row: any): void {
        this.originalData.push(row);
        this.handleSearch(this.state.searchTerm);
    }

    /**
     * Update a row
     */
    updateRow(rowId: string, updates: Record<string, any>): void {
        const rowIdKey = this.tableConfig.rowIdKey || 'id';
        const index = this.originalData.findIndex((row, i) =>
            String(row[rowIdKey] || i) === rowId
        );

        if (index !== -1) {
            this.originalData[index] = { ...this.originalData[index], ...updates };
            this.handleSearch(this.state.searchTerm);
        }
    }

    /**
     * Remove a row
     */
    removeRow(rowId: string): void {
        const rowIdKey = this.tableConfig.rowIdKey || 'id';
        this.originalData = this.originalData.filter((row, index) =>
            String(row[rowIdKey] || index) !== rowId
        );
        this.handleSearch(this.state.searchTerm);
    }

    /**
     * Get all data
     */
    getData(): any[] {
        return [...this.originalData];
    }

    /**
     * Get filtered data
     */
    getFilteredData(): any[] {
        return [...this.state.filteredData];
    }

    /**
     * Set loading state
     */
    setLoading(loading: boolean): void {
        this.setState({ loading });
    }

    /**
     * Refresh the table
     */
    refresh(): void {
        this.render();
        this.bindEvents();
    }
}
```

## CSS Styles

Create `src/tables/styles/data-table.css`:

```css
.data-table-container {
    position: relative;
}

/* Toolbar */
.data-table-container .table-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
    gap: 1rem;
    flex-wrap: wrap;
}

.data-table-container .search-box {
    flex: 1;
    max-width: 300px;
}

.data-table-container .search-input {
    width: 100%;
    padding: 0.5rem 0.75rem;
    border: 1px solid #ced4da;
    border-radius: 0.375rem;
}

.data-table-container .page-size-selector {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
}

.data-table-container .page-size-select {
    width: auto;
    padding: 0.25rem 0.5rem;
    border: 1px solid #ced4da;
    border-radius: 0.375rem;
}

/* Table */
.data-table-container .table-wrapper {
    overflow-x: auto;
    border: 1px solid #dee2e6;
    border-radius: 0.375rem;
}

.data-table-container .data-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.875rem;
}

.data-table-container .data-table th,
.data-table-container .data-table td {
    padding: 0.75rem;
    text-align: left;
    border-bottom: 1px solid #dee2e6;
    vertical-align: middle;
}

.data-table-container .data-table th {
    background-color: #f8f9fa;
    font-weight: 600;
    white-space: nowrap;
    user-select: none;
}

.data-table-container .data-table th.sortable {
    cursor: pointer;
}

.data-table-container .data-table th.sortable:hover {
    background-color: #e9ecef;
}

.data-table-container .data-table th .sort-icon {
    display: inline-block;
    width: 0;
    height: 0;
    margin-left: 0.5rem;
    vertical-align: middle;
    border-left: 4px solid transparent;
    border-right: 4px solid transparent;
}

.data-table-container .data-table th.sorted-asc .sort-icon {
    border-bottom: 6px solid #6c757d;
}

.data-table-container .data-table th.sorted-desc .sort-icon {
    border-top: 6px solid #6c757d;
}

/* Table variants */
.data-table-container .data-table.table-striped tbody tr:nth-child(odd) {
    background-color: #f8f9fa;
}

.data-table-container .data-table.table-hover tbody tr:hover {
    background-color: #e9ecef;
}

.data-table-container .data-table.table-bordered {
    border: 1px solid #dee2e6;
}

.data-table-container .data-table.table-bordered th,
.data-table-container .data-table.table-bordered td {
    border: 1px solid #dee2e6;
}

.data-table-container .data-table.table-compact th,
.data-table-container .data-table.table-compact td {
    padding: 0.5rem;
}

/* Cell types */
.data-table-container .cell-number,
.data-table-container .cell-currency {
    text-align: right;
    font-variant-numeric: tabular-nums;
}

.data-table-container .cell-date {
    white-space: nowrap;
}

/* Badges */
.data-table-container .badge {
    display: inline-block;
    padding: 0.25rem 0.5rem;
    font-size: 0.75rem;
    font-weight: 500;
    border-radius: 0.25rem;
}

.data-table-container .badge-success {
    background-color: #d1e7dd;
    color: #0f5132;
}

.data-table-container .badge-secondary {
    background-color: #e2e3e5;
    color: #41464b;
}

.data-table-container .badge-warning {
    background-color: #fff3cd;
    color: #664d03;
}

.data-table-container .badge-danger {
    background-color: #f8d7da;
    color: #842029;
}

/* Actions column */
.data-table-container .actions-column {
    width: 1%;
    white-space: nowrap;
    text-align: center;
}

.data-table-container .actions-column .btn {
    margin: 0 0.125rem;
}

/* Empty state */
.data-table-container .empty-row td {
    text-align: center;
    color: #6c757d;
    font-style: italic;
    padding: 2rem;
}

/* Footer / Pagination */
.data-table-container .table-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 1rem;
    flex-wrap: wrap;
    gap: 1rem;
}

.data-table-container .pagination-info {
    font-size: 0.875rem;
    color: #6c757d;
}

.data-table-container .pagination {
    display: flex;
    list-style: none;
    margin: 0;
    padding: 0;
    gap: 0.25rem;
}

.data-table-container .page-item {
    display: inline-block;
}

.data-table-container .page-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 2rem;
    padding: 0.375rem 0.75rem;
    font-size: 0.875rem;
    border: 1px solid #dee2e6;
    border-radius: 0.375rem;
    background: #fff;
    color: #0d6efd;
    cursor: pointer;
}

.data-table-container .page-item.active .page-link {
    background-color: #0d6efd;
    border-color: #0d6efd;
    color: #fff;
}

.data-table-container .page-item.disabled .page-link {
    color: #6c757d;
    cursor: not-allowed;
    background-color: #f8f9fa;
}

.data-table-container .page-link:hover:not(:disabled) {
    background-color: #e9ecef;
}

/* Loading overlay */
.data-table-container .loading-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(255, 255, 255, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;
}

.data-table-container .spinner {
    width: 2rem;
    height: 2rem;
    border: 3px solid #dee2e6;
    border-top-color: #0d6efd;
    border-radius: 50%;
    animation: spinner-spin 0.75s linear infinite;
}

@keyframes spinner-spin {
    to {
        transform: rotate(360deg);
    }
}

/* Button styles */
.data-table-container .btn {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.25rem 0.5rem;
    font-size: 0.75rem;
    font-weight: 500;
    border: 1px solid transparent;
    border-radius: 0.25rem;
    cursor: pointer;
    text-decoration: none;
}

.data-table-container .btn-sm {
    padding: 0.25rem 0.5rem;
    font-size: 0.75rem;
}

.data-table-container .btn-primary {
    color: #fff;
    background-color: #0d6efd;
    border-color: #0d6efd;
}

.data-table-container .btn-secondary {
    color: #fff;
    background-color: #6c757d;
    border-color: #6c757d;
}

.data-table-container .btn-danger {
    color: #fff;
    background-color: #dc3545;
    border-color: #dc3545;
}

.data-table-container .btn-outline-primary {
    color: #0d6efd;
    background: transparent;
    border-color: #0d6efd;
}

.data-table-container .btn-outline-secondary {
    color: #6c757d;
    background: transparent;
    border-color: #6c757d;
}

.data-table-container .btn-outline-danger {
    color: #dc3545;
    background: transparent;
    border-color: #dc3545;
}
```

## Export Files

Create `src/tables/index.ts`:

```typescript
export * from './types';
export { DataTable, DataTableOptions } from './DataTable';
```

Update `src/index.ts`:

```typescript
// Core exports
export { Component } from './Component';
export type { ComponentOptions, ComponentState } from './Component';
export { createComponent } from './createComponent';
export type { ModuleComponentOptions } from './createComponent';

// Utilities
export { dom, events, async as asyncUtils, http } from './utils/helpers';

// Forms
export * from './forms';

// Tables
export * from './tables';

// Re-export Handlebars for convenience
export { default as Handlebars } from 'handlebars';
```

## Usage Example

```typescript
import { DataTable } from '@progalaxyelabs/stonescriptui-core';

const table = new DataTable('#products-table', {
    config: {
        columns: [
            { key: 'id', label: 'ID', width: '60px', sortable: true },
            { key: 'name', label: 'Product Name', sortable: true },
            { key: 'price', label: 'Price', type: 'currency', sortable: true },
            { key: 'stock', label: 'Stock', type: 'number', sortable: true },
            { key: 'active', label: 'Status', type: 'boolean' }
        ],
        actions: [
            { key: 'edit', label: 'Edit', className: 'btn-outline-primary', url: (row) => `/products/${row.id}/edit` },
            { key: 'delete', label: 'Delete', className: 'btn-outline-danger', confirm: 'Are you sure?' }
        ],
        pagination: true,
        pageSize: 10,
        searchable: true
    },
    data: [
        { id: 1, name: 'Product A', price: 1500, stock: 100, active: true },
        { id: 2, name: 'Product B', price: 2500, stock: 50, active: true },
        { id: 3, name: 'Product C', price: 3500, stock: 0, active: false }
    ],
    events: {
        onDelete: async (row, onComplete) => {
            await fetch(`/api/products/${row.id}`, { method: 'DELETE' });
            onComplete();
        },
        onSort: (sort) => console.log('Sorted:', sort),
        onSearch: (term) => console.log('Search:', term)
    }
});

await table.init();
```

## Testing Checklist

1. [ ] Table renders with columns and data
2. [ ] Column sorting works (asc/desc toggle)
3. [ ] Search filters data correctly
4. [ ] Pagination displays correct pages
5. [ ] Page size change works
6. [ ] Action buttons render
7. [ ] Delete confirmation shows
8. [ ] Empty state shows when no data
9. [ ] Loading overlay displays
10. [ ] `setData()` updates table
11. [ ] `addRow()` adds new row
12. [ ] `removeRow()` removes row
13. [ ] Currency/number formatting works
14. [ ] Boolean badges display correctly
