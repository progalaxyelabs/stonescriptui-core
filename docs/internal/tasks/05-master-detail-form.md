# Task 05: MasterDetailForm Component

## Objective

Create a component for the common "header + line items" pattern used in invoices, orders, and bills. This combines a master form (header data) with a detail table (line items).

## File to Create

`src/forms/MasterDetailForm.ts`

## Dependencies

- Types from `./types.ts`
- `DynamicForm` from `./DynamicForm.ts`
- `FormFieldControl` from `./FormFieldControl.ts`
- Base `Component` class from `../Component.ts`

## Template File

Create `src/forms/templates/master-detail-form.hbs`:

```handlebars
<div class="master-detail-form {{className}}">
    <!-- Master Section (Header) -->
    <div class="master-section">
        <h4 class="section-title">{{masterTitle}}</h4>
        <div class="master-fields">
            {{#each masterFields}}
            <div class="master-field-wrapper" data-master-field="{{this.key}}">
                <!-- Field mounted by component -->
            </div>
            {{/each}}
        </div>
    </div>

    <!-- Detail Section (Line Items) -->
    <div class="detail-section">
        <div class="detail-header">
            <h4 class="section-title">{{detailTitle}}</h4>
            <button type="button" class="btn btn-sm btn-outline-primary btn-add-row" {{#if disabled}}disabled{{/if}}>
                + Add Row
            </button>
        </div>

        <div class="detail-table-wrapper">
            <table class="detail-table">
                <thead>
                    <tr>
                        {{#each detailColumns}}
                        <th style="{{#if this.width}}width: {{this.width}}{{/if}}">
                            {{this.label}}
                            {{#if this.required}}<span class="required">*</span>{{/if}}
                        </th>
                        {{/each}}
                        <th class="actions-column">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {{#each detailRows}}
                    <tr data-row-id="{{this._tempId}}">
                        {{#each ../detailColumns}}
                        <td data-field="{{this.key}}">
                            <!-- Field mounted by component -->
                        </td>
                        {{/each}}
                        <td class="actions-column">
                            <button type="button" class="btn btn-sm btn-outline-danger btn-delete-row" data-row-id="{{this._tempId}}">
                                Delete
                            </button>
                        </td>
                    </tr>
                    {{/each}}
                    {{#unless detailRows.length}}
                    <tr class="empty-row">
                        <td colspan="{{addOne detailColumns.length}}">
                            No items added. Click "Add Row" to add items.
                        </td>
                    </tr>
                    {{/unless}}
                </tbody>
            </table>
        </div>

        {{#if showTotals}}
        <div class="detail-totals">
            {{#each totals}}
            <div class="total-row">
                <span class="total-label">{{this.label}}:</span>
                <span class="total-value">{{this.value}}</span>
            </div>
            {{/each}}
        </div>
        {{/if}}
    </div>

    <!-- Form Actions -->
    <div class="form-actions">
        <button type="button" class="btn btn-primary btn-submit" {{#if submitting}}disabled{{/if}}>
            {{#if submitting}}<span class="spinner"></span>{{/if}}
            {{submitLabel}}
        </button>
        {{#if showCancel}}
        <button type="button" class="btn btn-outline-secondary btn-cancel" {{#if submitting}}disabled{{/if}}>
            {{cancelLabel}}
        </button>
        {{/if}}
    </div>
</div>
```

## Types to Add

Add to `src/forms/types.ts`:

```typescript
export interface DetailColumn {
    key: string;
    label: string;
    width?: string;
    required?: boolean;
}

export interface TotalConfig {
    key: string;
    label: string;
    calculateFn: (details: DetailRecord[]) => number | string;
    format?: 'currency' | 'number' | 'text';
}

export interface MasterDetailConfig {
    masterTitle: string;
    detailTitle: string;
    masterFields: FormFieldConfig[];
    detailFields: FormFieldConfig[];
    detailColumns: DetailColumn[];
    totals?: TotalConfig[];
    submitLabel?: string;
    cancelLabel?: string;
    showCancel?: boolean;
}

export interface MasterDetailEvents {
    onSubmit?: (data: MasterDetailState) => void | Promise<void>;
    onCancel?: () => void;
    onChange?: (data: MasterDetailState) => void;
    onMasterChange?: (master: Record<string, any>) => void;
    onDetailChange?: (details: DetailRecord[]) => void;
    onRowAdd?: (row: DetailRecord) => void;
    onRowDelete?: (rowId: string) => void;
}
```

## Component Implementation

```typescript
import { Component, ComponentState } from '../Component';
import {
    MasterDetailConfig,
    MasterDetailState,
    MasterDetailEvents,
    DetailRecord,
    FormFieldConfig
} from './types';
import { FormFieldControl } from './FormFieldControl';
import { validateField } from './validation';
import Handlebars from 'handlebars';

// Register helper for adding numbers
Handlebars.registerHelper('addOne', (value) => value + 1);

interface MasterDetailFormState extends ComponentState {
    master: Record<string, any>;
    details: DetailRecord[];
    submitting: boolean;
    disabled: boolean;
}

export interface MasterDetailFormOptions {
    config: MasterDetailConfig;
    initialMaster?: Record<string, any>;
    initialDetails?: DetailRecord[];
    events?: MasterDetailEvents;
    className?: string;
    disabled?: boolean;
}

export class MasterDetailForm extends Component<MasterDetailFormState> {
    private formConfig: MasterDetailConfig;
    private events: MasterDetailEvents;
    private className?: string;

    // Field control tracking
    private masterControls: Map<string, FormFieldControl> = new Map();
    private detailControls: Map<string, Map<string, FormFieldControl>> = new Map();

    constructor(selector: string, options: MasterDetailFormOptions) {
        // Build initial master values
        const initialMaster = MasterDetailForm.buildInitialMaster(
            options.config.masterFields,
            options.initialMaster
        );

        // Build initial detail rows
        const initialDetails = options.initialDetails?.map(d => ({
            ...d,
            _tempId: d._tempId || MasterDetailForm.generateTempId()
        })) || [];

        super(
            {
                selector,
                template: '/forms/templates/master-detail-form.hbs'
            },
            {
                master: initialMaster,
                details: initialDetails,
                submitting: false,
                disabled: options.disabled || false
            }
        );

        this.formConfig = options.config;
        this.events = options.events || {};
        this.className = options.className;
    }

    /**
     * Generate unique temporary ID for detail rows
     */
    static generateTempId(): string {
        return `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Build initial master values
     */
    static buildInitialMaster(
        fields: FormFieldConfig[],
        initialData?: Record<string, any>
    ): Record<string, any> {
        const values: Record<string, any> = {};

        fields.forEach(field => {
            if (initialData && initialData[field.key] !== undefined) {
                values[field.key] = initialData[field.key];
            } else {
                values[field.key] = FormFieldControl.getDefaultValue(field);
            }
        });

        return values;
    }

    /**
     * Initialize the form
     */
    async init(selector?: string): Promise<void> {
        await super.init(selector);
        await this.mountAllControls();
    }

    /**
     * Mount all field controls
     */
    private async mountAllControls(): Promise<void> {
        await this.mountMasterControls();
        await this.mountDetailControls();
    }

    /**
     * Mount master field controls
     */
    private async mountMasterControls(): Promise<void> {
        for (const field of this.formConfig.masterFields) {
            const wrapper = this.container?.querySelector(
                `[data-master-field="${field.key}"]`
            );

            if (!wrapper) continue;

            const fieldSelector = `#master-field-${field.key}`;
            wrapper.id = `master-field-${field.key}`;

            const control = new FormFieldControl(fieldSelector, {
                config: field,
                initialValue: this.state.master[field.key],
                onValueChange: (value) => this.handleMasterFieldChange(field.key, value),
                onBlur: () => {}
            });

            await control.init();
            this.masterControls.set(field.key, control);
        }
    }

    /**
     * Mount detail row field controls
     */
    private async mountDetailControls(): Promise<void> {
        for (const row of this.state.details) {
            await this.mountDetailRowControls(row._tempId);
        }
    }

    /**
     * Mount controls for a single detail row
     */
    private async mountDetailRowControls(rowId: string): Promise<void> {
        const rowControls = new Map<string, FormFieldControl>();
        const row = this.state.details.find(d => d._tempId === rowId);

        if (!row) return;

        for (const field of this.formConfig.detailFields) {
            const cell = this.container?.querySelector(
                `tr[data-row-id="${rowId}"] td[data-field="${field.key}"]`
            );

            if (!cell) continue;

            const fieldSelector = `#detail-field-${rowId}-${field.key}`;
            cell.id = `detail-field-${rowId}-${field.key}`;

            const control = new FormFieldControl(fieldSelector, {
                config: { ...field, label: '' },  // No label in table cells
                showLabel: false,
                initialValue: row[field.key],
                onValueChange: (value) => this.handleDetailFieldChange(rowId, field.key, value),
                onBlur: () => {}
            });

            await control.init();
            rowControls.set(field.key, control);
        }

        this.detailControls.set(rowId, rowControls);
    }

    /**
     * Transform state for template rendering
     */
    protected getData(): any {
        const config = this.formConfig;
        const { master, details, submitting, disabled } = this.state;

        // Calculate totals
        const totals = config.totals?.map(totalConfig => ({
            label: totalConfig.label,
            value: this.formatTotalValue(
                totalConfig.calculateFn(details),
                totalConfig.format
            )
        }));

        return {
            className: this.className || '',
            masterTitle: config.masterTitle,
            detailTitle: config.detailTitle,
            masterFields: config.masterFields,
            detailColumns: config.detailColumns,
            detailRows: details,
            showTotals: totals && totals.length > 0,
            totals,
            submitLabel: config.submitLabel || 'Save',
            cancelLabel: config.cancelLabel || 'Cancel',
            showCancel: config.showCancel ?? false,
            submitting,
            disabled
        };
    }

    /**
     * Format total value based on type
     */
    private formatTotalValue(value: number | string, format?: 'currency' | 'number' | 'text'): string {
        if (typeof value === 'string') return value;

        switch (format) {
            case 'currency':
                return new Intl.NumberFormat('en-IN', {
                    style: 'currency',
                    currency: 'INR'
                }).format(value);
            case 'number':
                return new Intl.NumberFormat('en-IN').format(value);
            default:
                return String(value);
        }
    }

    /**
     * Bind form-level events
     */
    protected bindEvents(): void {
        // Add row button
        this.addEventListener('.btn-add-row', 'click', () => {
            this.addRow();
        });

        // Delete row buttons (delegated)
        this.container?.querySelectorAll('.btn-delete-row').forEach((btn, index) => {
            const rowId = btn.getAttribute('data-row-id');
            if (rowId) {
                this.addEventListener(`.btn-delete-row[data-row-id="${rowId}"]`, 'click', () => {
                    this.deleteRow(rowId);
                });
            }
        });

        // Submit button
        this.addEventListener('.btn-submit', 'click', () => {
            this.handleSubmit();
        });

        // Cancel button
        if (this.formConfig.showCancel) {
            this.addEventListener('.btn-cancel', 'click', () => {
                this.events.onCancel?.();
            });
        }
    }

    /**
     * Handle master field changes
     */
    private handleMasterFieldChange(key: string, value: any): void {
        const newMaster = { ...this.state.master, [key]: value };

        // Handle calculated fields
        this.formConfig.masterFields.forEach(field => {
            if (field.calculatedFrom?.includes(key) && field.calculateFn) {
                newMaster[field.key] = field.calculateFn(newMaster);
                this.masterControls.get(field.key)?.setValue(newMaster[field.key]);
            }
        });

        this.setState({ master: newMaster });

        this.events.onMasterChange?.(newMaster);
        this.emitChange();
    }

    /**
     * Handle detail field changes
     */
    private handleDetailFieldChange(rowId: string, key: string, value: any): void {
        const newDetails = this.state.details.map(row => {
            if (row._tempId !== rowId) return row;

            const updatedRow = { ...row, [key]: value };

            // Handle calculated fields within the row
            this.formConfig.detailFields.forEach(field => {
                if (field.calculatedFrom?.includes(key) && field.calculateFn) {
                    updatedRow[field.key] = field.calculateFn(updatedRow);

                    // Update the control
                    const rowControls = this.detailControls.get(rowId);
                    rowControls?.get(field.key)?.setValue(updatedRow[field.key]);
                }
            });

            return updatedRow;
        });

        this.setState({ details: newDetails });

        // Re-render totals if any
        if (this.formConfig.totals) {
            this.render();
        }

        this.events.onDetailChange?.(newDetails);
        this.emitChange();
    }

    /**
     * Add a new detail row
     */
    addRow(): void {
        const newRow: DetailRecord = {
            _tempId: MasterDetailForm.generateTempId()
        };

        // Initialize all fields with default values
        this.formConfig.detailFields.forEach(field => {
            newRow[field.key] = FormFieldControl.getDefaultValue(field);
        });

        const newDetails = [...this.state.details, newRow];
        this.setState({ details: newDetails });

        // Re-render and mount new row controls
        this.render();
        this.mountAllControls();

        this.events.onRowAdd?.(newRow);
        this.events.onDetailChange?.(newDetails);
        this.emitChange();
    }

    /**
     * Delete a detail row
     */
    deleteRow(rowId: string): void {
        if (!confirm('Are you sure you want to delete this row?')) {
            return;
        }

        // Clean up controls for the row
        const rowControls = this.detailControls.get(rowId);
        rowControls?.forEach(control => control.destroy());
        this.detailControls.delete(rowId);

        const newDetails = this.state.details.filter(row => row._tempId !== rowId);
        this.setState({ details: newDetails });

        // Re-render
        this.render();
        this.mountAllControls();

        this.events.onRowDelete?.(rowId);
        this.events.onDetailChange?.(newDetails);
        this.emitChange();
    }

    /**
     * Emit combined change event
     */
    private emitChange(): void {
        this.events.onChange?.({
            master: this.state.master,
            details: this.state.details
        });
    }

    /**
     * Validate the entire form
     */
    validate(): { master: Record<string, string>; details: Record<string, Record<string, string>> } {
        const masterErrors: Record<string, string> = {};
        const detailErrors: Record<string, Record<string, string>> = {};

        // Validate master fields
        this.formConfig.masterFields.forEach(field => {
            const error = validateField(this.state.master[field.key], field, this.state.master);
            if (error) {
                masterErrors[field.key] = error;
            }
        });

        // Validate detail rows
        this.state.details.forEach(row => {
            const rowErrors: Record<string, string> = {};

            this.formConfig.detailFields.forEach(field => {
                const error = validateField(row[field.key], field, row);
                if (error) {
                    rowErrors[field.key] = error;
                }
            });

            if (Object.keys(rowErrors).length > 0) {
                detailErrors[row._tempId] = rowErrors;
            }
        });

        return { master: masterErrors, details: detailErrors };
    }

    /**
     * Handle form submission
     */
    private async handleSubmit(): Promise<void> {
        // Validate
        const errors = this.validate();
        const hasErrors =
            Object.keys(errors.master).length > 0 ||
            Object.keys(errors.details).length > 0;

        if (hasErrors) {
            // Show errors on controls
            Object.entries(errors.master).forEach(([key, error]) => {
                const control = this.masterControls.get(key);
                control?.setError(error);
                control?.markAsTouched();
            });

            Object.entries(errors.details).forEach(([rowId, rowErrors]) => {
                const rowControls = this.detailControls.get(rowId);
                Object.entries(rowErrors).forEach(([key, error]) => {
                    const control = rowControls?.get(key);
                    control?.setError(error);
                    control?.markAsTouched();
                });
            });

            // Show alert for required details
            if (this.state.details.length === 0) {
                alert(`Please add at least one ${this.formConfig.detailTitle.toLowerCase()}`);
            }

            return;
        }

        // Submit
        this.setState({ submitting: true });

        try {
            // Clean up temp IDs for submission
            const cleanDetails = this.state.details.map(row => {
                const { _tempId, ...clean } = row;
                return clean;
            });

            await this.events.onSubmit?.({
                master: this.state.master,
                details: cleanDetails as DetailRecord[]
            });
        } finally {
            this.setState({ submitting: false });
        }
    }

    // Public API

    getMasterData(): Record<string, any> {
        return { ...this.state.master };
    }

    getDetails(): DetailRecord[] {
        return [...this.state.details];
    }

    getData(): MasterDetailState {
        return {
            master: this.state.master,
            details: this.state.details
        };
    }

    setMasterValue(key: string, value: any): void {
        this.handleMasterFieldChange(key, value);
        this.masterControls.get(key)?.setValue(value);
    }

    setDetailValue(rowId: string, key: string, value: any): void {
        this.handleDetailFieldChange(rowId, key, value);
        this.detailControls.get(rowId)?.get(key)?.setValue(value);
    }

    isValid(): boolean {
        const errors = this.validate();
        return (
            Object.keys(errors.master).length === 0 &&
            Object.keys(errors.details).length === 0 &&
            this.state.details.length > 0
        );
    }

    destroy(): void {
        // Clean up all controls
        this.masterControls.forEach(control => control.destroy());
        this.masterControls.clear();

        this.detailControls.forEach(rowControls => {
            rowControls.forEach(control => control.destroy());
        });
        this.detailControls.clear();

        super.destroy();
    }
}
```

## CSS Styles

Create `src/forms/styles/master-detail-form.css`:

```css
.master-detail-form {
    max-width: 1200px;
}

.master-detail-form .section-title {
    font-size: 1.125rem;
    font-weight: 600;
    margin-bottom: 1rem;
    padding-bottom: 0.5rem;
    border-bottom: 1px solid #dee2e6;
}

/* Master Section */
.master-detail-form .master-section {
    margin-bottom: 2rem;
}

.master-detail-form .master-fields {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 1rem;
}

/* Detail Section */
.master-detail-form .detail-section {
    margin-bottom: 2rem;
}

.master-detail-form .detail-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
}

.master-detail-form .detail-header .section-title {
    margin-bottom: 0;
    border-bottom: none;
    padding-bottom: 0;
}

.master-detail-form .detail-table-wrapper {
    overflow-x: auto;
    border: 1px solid #dee2e6;
    border-radius: 0.375rem;
}

.master-detail-form .detail-table {
    width: 100%;
    border-collapse: collapse;
    min-width: 600px;
}

.master-detail-form .detail-table th,
.master-detail-form .detail-table td {
    padding: 0.5rem;
    text-align: left;
    border-bottom: 1px solid #dee2e6;
    vertical-align: middle;
}

.master-detail-form .detail-table th {
    background-color: #f8f9fa;
    font-weight: 600;
    font-size: 0.875rem;
    white-space: nowrap;
}

.master-detail-form .detail-table th .required {
    color: #dc3545;
}

.master-detail-form .detail-table tbody tr:hover {
    background-color: #f8f9fa;
}

.master-detail-form .detail-table .empty-row td {
    text-align: center;
    color: #6c757d;
    font-style: italic;
    padding: 2rem;
}

.master-detail-form .detail-table .actions-column {
    width: 80px;
    text-align: center;
}

/* Remove field margins in table cells */
.master-detail-form .detail-table .form-field {
    margin-bottom: 0;
}

.master-detail-form .detail-table .form-control,
.master-detail-form .detail-table .form-select {
    padding: 0.25rem 0.5rem;
    font-size: 0.875rem;
}

/* Totals */
.master-detail-form .detail-totals {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    margin-top: 1rem;
    padding: 1rem;
    background-color: #f8f9fa;
    border-radius: 0.375rem;
}

.master-detail-form .total-row {
    display: flex;
    gap: 1rem;
    padding: 0.25rem 0;
    font-size: 0.875rem;
}

.master-detail-form .total-row:last-child {
    font-weight: 600;
    font-size: 1rem;
    border-top: 1px solid #dee2e6;
    padding-top: 0.5rem;
    margin-top: 0.25rem;
}

.master-detail-form .total-label {
    min-width: 120px;
    text-align: right;
}

.master-detail-form .total-value {
    min-width: 100px;
    text-align: right;
}

/* Form Actions */
.master-detail-form .form-actions {
    display: flex;
    gap: 0.5rem;
    margin-top: 1.5rem;
    padding-top: 1rem;
    border-top: 1px solid #dee2e6;
}

/* Button styles same as DynamicForm */
.master-detail-form .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    font-size: 1rem;
    font-weight: 500;
    line-height: 1.5;
    border: 1px solid transparent;
    border-radius: 0.375rem;
    cursor: pointer;
    transition: all 0.15s ease-in-out;
}

.master-detail-form .btn-sm {
    padding: 0.25rem 0.5rem;
    font-size: 0.875rem;
}

.master-detail-form .btn:disabled {
    opacity: 0.65;
    cursor: not-allowed;
}

.master-detail-form .btn-primary {
    color: #fff;
    background-color: #0d6efd;
    border-color: #0d6efd;
}

.master-detail-form .btn-outline-primary {
    color: #0d6efd;
    background-color: transparent;
    border-color: #0d6efd;
}

.master-detail-form .btn-outline-primary:hover:not(:disabled) {
    color: #fff;
    background-color: #0d6efd;
}

.master-detail-form .btn-outline-danger {
    color: #dc3545;
    background-color: transparent;
    border-color: #dc3545;
}

.master-detail-form .btn-outline-danger:hover:not(:disabled) {
    color: #fff;
    background-color: #dc3545;
}

.master-detail-form .btn-outline-secondary {
    color: #6c757d;
    background-color: transparent;
    border-color: #6c757d;
}

.master-detail-form .spinner {
    width: 1rem;
    height: 1rem;
    border: 2px solid currentColor;
    border-right-color: transparent;
    border-radius: 50%;
    animation: spinner-spin 0.75s linear infinite;
}

@keyframes spinner-spin {
    to {
        transform: rotate(360deg);
    }
}
```

## Export Updates

Update `src/forms/index.ts`:

```typescript
export * from './types';
export { FormFieldControl, FormFieldControlOptions } from './FormFieldControl';
export { DynamicForm, DynamicFormOptions } from './DynamicForm';
export { MasterDetailForm, MasterDetailFormOptions } from './MasterDetailForm';
export {
    validators,
    validateField,
    validateForm,
    isFormValid,
    createValidator,
    composeValidators,
    matchesField,
    dateAfterField,
    validateIf,
    ValidationResult
} from './validation';
```

## Usage Example

```typescript
import { MasterDetailForm } from '@progalaxyelabs/stonescriptui-core';

const invoiceForm = new MasterDetailForm('#invoice-form', {
    config: {
        masterTitle: 'Invoice Details',
        detailTitle: 'Line Items',
        masterFields: [
            {
                key: 'invoice_date',
                type: 'date',
                label: 'Invoice Date',
                defaultValue: 'TODAY',
                validation: { required: true }
            },
            {
                key: 'vendor_id',
                type: 'select',
                label: 'Vendor',
                options: [
                    { value: 1, label: 'Vendor A' },
                    { value: 2, label: 'Vendor B' }
                ],
                validation: { required: true }
            }
        ],
        detailFields: [
            {
                key: 'item_name',
                type: 'text',
                label: 'Item',
                validation: { required: true }
            },
            {
                key: 'quantity',
                type: 'number',
                label: 'Qty',
                defaultValue: 1,
                validation: { required: true, min: 1 }
            },
            {
                key: 'price',
                type: 'number',
                label: 'Price',
                validation: { required: true, min: 0 }
            },
            {
                key: 'total',
                type: 'number',
                label: 'Total',
                readonly: true,
                calculatedFrom: ['quantity', 'price'],
                calculateFn: (row) => (row.quantity || 0) * (row.price || 0)
            }
        ],
        detailColumns: [
            { key: 'item_name', label: 'Item', required: true },
            { key: 'quantity', label: 'Qty', width: '80px', required: true },
            { key: 'price', label: 'Price', width: '100px', required: true },
            { key: 'total', label: 'Total', width: '100px' }
        ],
        totals: [
            {
                key: 'subtotal',
                label: 'Subtotal',
                calculateFn: (details) => details.reduce((sum, row) => sum + (row.total || 0), 0),
                format: 'currency'
            },
            {
                key: 'tax',
                label: 'Tax (18%)',
                calculateFn: (details) => details.reduce((sum, row) => sum + (row.total || 0), 0) * 0.18,
                format: 'currency'
            },
            {
                key: 'grandTotal',
                label: 'Grand Total',
                calculateFn: (details) => {
                    const subtotal = details.reduce((sum, row) => sum + (row.total || 0), 0);
                    return subtotal * 1.18;
                },
                format: 'currency'
            }
        ],
        submitLabel: 'Save Invoice',
        showCancel: true
    },
    events: {
        onSubmit: async (data) => {
            console.log('Invoice submitted:', data);
            await fetch('/api/invoices', {
                method: 'POST',
                body: JSON.stringify(data)
            });
        },
        onChange: (data) => {
            console.log('Data changed:', data);
        }
    }
});

await invoiceForm.init();
```

## Testing Checklist

1. [ ] Master fields render correctly
2. [ ] Detail table renders with columns
3. [ ] "Add Row" button adds new row
4. [ ] "Delete" button removes row (with confirmation)
5. [ ] Calculated fields update automatically
6. [ ] Totals update when details change
7. [ ] Validation errors show on submit
8. [ ] Submit disabled during submission
9. [ ] `getData()` returns master + details
10. [ ] `setMasterValue()` updates master field
11. [ ] Empty state shows "No items" message
12. [ ] Form cleanup on destroy
