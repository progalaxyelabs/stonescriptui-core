# Task 03: DynamicForm Component

## Objective

Create a form container component that renders multiple FormFieldControl components and handles form-level operations (submit, reset, validation).

## File to Create

`src/forms/DynamicForm.ts`

## Dependencies

- Types from `./types.ts`
- `FormFieldControl` from `./FormFieldControl.ts`
- Base `Component` class from `../Component.ts`

## Template File

Create `src/forms/templates/dynamic-form.hbs`:

```handlebars
<form class="dynamic-form {{className}}" novalidate>
    {{#if title}}
    <h3 class="form-title">{{title}}</h3>
    {{/if}}

    <div class="form-fields {{layoutClass}}">
        {{#each fields}}
        <div class="form-field-wrapper" data-field-key="{{this.key}}">
            <!-- Field will be mounted here by component -->
        </div>
        {{/each}}
    </div>

    <div class="form-actions">
        <button type="submit" class="btn btn-primary" {{#if submitting}}disabled{{/if}}>
            {{#if submitting}}
            <span class="spinner"></span>
            {{/if}}
            {{submitLabel}}
        </button>

        {{#if showReset}}
        <button type="button" class="btn btn-secondary btn-reset" {{#if submitting}}disabled{{/if}}>
            {{resetLabel}}
        </button>
        {{/if}}

        {{#if showCancel}}
        <button type="button" class="btn btn-outline-secondary btn-cancel" {{#if submitting}}disabled{{/if}}>
            {{cancelLabel}}
        </button>
        {{/if}}
    </div>
</form>
```

## Component Implementation

```typescript
import { Component, ComponentState } from '../Component';
import { FormConfig, FormFieldConfig, FormState, FormEvents } from './types';
import { FormFieldControl } from './FormFieldControl';

interface DynamicFormState extends ComponentState {
    values: Record<string, any>;
    errors: Record<string, string>;
    touched: Record<string, boolean>;
    dirty: boolean;
    valid: boolean;
    submitting: boolean;
}

export interface DynamicFormOptions {
    config: FormConfig;
    initialData?: Record<string, any>;
    events?: FormEvents;
    title?: string;
    className?: string;
}

export class DynamicForm extends Component<DynamicFormState> {
    private formConfig: FormConfig;
    private events: FormEvents;
    private fieldControls: Map<string, FormFieldControl> = new Map();
    private title?: string;
    private className?: string;

    constructor(selector: string, options: DynamicFormOptions) {
        // Build initial values from config and initialData
        const initialValues = DynamicForm.buildInitialValues(
            options.config.fields,
            options.initialData
        );

        super(
            {
                selector,
                template: '/forms/templates/dynamic-form.hbs'
            },
            {
                values: initialValues,
                errors: {},
                touched: {},
                dirty: false,
                valid: true,
                submitting: false
            }
        );

        this.formConfig = options.config;
        this.events = options.events || {};
        this.title = options.title;
        this.className = options.className;
    }

    /**
     * Build initial values from field configs and provided data
     */
    static buildInitialValues(
        fields: FormFieldConfig[],
        initialData?: Record<string, any>
    ): Record<string, any> {
        const values: Record<string, any> = {};

        fields.forEach(field => {
            // Priority: initialData > defaultValue > type default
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

        // Mount field controls after initial render
        await this.mountFieldControls();
    }

    /**
     * Mount FormFieldControl components for each field
     */
    private async mountFieldControls(): Promise<void> {
        for (const field of this.formConfig.fields) {
            const wrapper = this.container?.querySelector(
                `[data-field-key="${field.key}"]`
            );

            if (!wrapper) continue;

            // Create unique selector for this field
            const fieldSelector = `#field-wrapper-${field.key}`;
            wrapper.id = `field-wrapper-${field.key}`;

            const control = new FormFieldControl(fieldSelector, {
                config: field,
                initialValue: this.state.values[field.key],
                onValueChange: (value) => this.handleFieldChange(field.key, value),
                onBlur: () => this.handleFieldBlur(field.key)
            });

            await control.init();
            this.fieldControls.set(field.key, control);
        }
    }

    /**
     * Transform state for template rendering
     */
    protected getData(): any {
        const config = this.formConfig;

        return {
            title: this.title,
            className: this.className || '',
            layoutClass: config.layout === 'horizontal' ? 'form-horizontal' : 'form-vertical',
            fields: config.fields,
            submitLabel: config.submitLabel || 'Submit',
            resetLabel: config.resetLabel || 'Reset',
            cancelLabel: config.cancelLabel || 'Cancel',
            showReset: config.showReset ?? false,
            showCancel: config.showCancel ?? false,
            submitting: this.state.submitting
        };
    }

    /**
     * Bind form-level events
     */
    protected bindEvents(): void {
        // Form submit
        this.addEventListener('form', 'submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });

        // Reset button
        if (this.formConfig.showReset) {
            this.addEventListener('.btn-reset', 'click', () => {
                this.handleReset();
            });
        }

        // Cancel button
        if (this.formConfig.showCancel) {
            this.addEventListener('.btn-cancel', 'click', () => {
                this.events.onCancel?.();
            });
        }
    }

    /**
     * Handle field value changes
     */
    private handleFieldChange(key: string, value: any): void {
        const newValues = { ...this.state.values, [key]: value };

        // Handle calculated fields
        this.formConfig.fields.forEach(field => {
            if (field.calculatedFrom?.includes(key) && field.calculateFn) {
                newValues[field.key] = field.calculateFn(newValues);

                // Update the field control
                const control = this.fieldControls.get(field.key);
                control?.setValue(newValues[field.key]);
            }
        });

        // Validate the changed field
        const control = this.fieldControls.get(key);
        const error = control?.validate(value) || null;

        const newErrors = { ...this.state.errors };
        if (error) {
            newErrors[key] = error;
        } else {
            delete newErrors[key];
        }

        this.setState({
            values: newValues,
            errors: newErrors,
            dirty: true,
            valid: Object.keys(newErrors).length === 0
        });

        // Emit events
        this.events.onFieldChange?.(key, value);
        this.events.onChange?.(newValues);
    }

    /**
     * Handle field blur
     */
    private handleFieldBlur(key: string): void {
        this.setState({
            touched: { ...this.state.touched, [key]: true }
        });
    }

    /**
     * Handle form submission
     */
    private async handleSubmit(): Promise<void> {
        // Validate all fields
        const errors = this.validateAll();

        if (Object.keys(errors).length > 0) {
            // Mark all fields as touched to show errors
            const touched: Record<string, boolean> = {};
            this.formConfig.fields.forEach(field => {
                touched[field.key] = true;
                this.fieldControls.get(field.key)?.markAsTouched();
            });

            this.setState({
                errors,
                touched,
                valid: false
            });

            return;
        }

        // Submit
        this.setState({ submitting: true });

        try {
            await this.events.onSubmit?.(this.state.values);
        } finally {
            this.setState({ submitting: false });
        }
    }

    /**
     * Handle form reset
     */
    private handleReset(): void {
        // Reset all field controls
        this.fieldControls.forEach(control => control.reset());

        // Reset form state
        const initialValues = DynamicForm.buildInitialValues(
            this.formConfig.fields
        );

        this.setState({
            values: initialValues,
            errors: {},
            touched: {},
            dirty: false,
            valid: true
        });

        this.events.onReset?.();
    }

    /**
     * Validate all fields
     */
    validateAll(): Record<string, string> {
        const errors: Record<string, string> = {};

        this.fieldControls.forEach((control, key) => {
            const error = control.validate();
            if (error) {
                errors[key] = error;
            }
        });

        return errors;
    }

    // Public API

    /**
     * Get all form values
     */
    getValues(): Record<string, any> {
        return { ...this.state.values };
    }

    /**
     * Get a specific field value
     */
    getValue(key: string): any {
        return this.state.values[key];
    }

    /**
     * Set a specific field value
     */
    setValue(key: string, value: any): void {
        this.handleFieldChange(key, value);
        this.fieldControls.get(key)?.setValue(value);
    }

    /**
     * Set multiple values at once
     */
    setValues(values: Record<string, any>): void {
        Object.entries(values).forEach(([key, value]) => {
            this.setValue(key, value);
        });
    }

    /**
     * Patch values (merge with existing)
     */
    patchValues(values: Record<string, any>): void {
        this.setValues({ ...this.state.values, ...values });
    }

    /**
     * Check if form is valid
     */
    isValid(): boolean {
        return Object.keys(this.validateAll()).length === 0;
    }

    /**
     * Check if form is dirty
     */
    isDirty(): boolean {
        return this.state.dirty;
    }

    /**
     * Reset the form
     */
    reset(): void {
        this.handleReset();
    }

    /**
     * Submit the form programmatically
     */
    submit(): void {
        this.handleSubmit();
    }

    /**
     * Get form state
     */
    getFormState(): FormState {
        return {
            values: this.state.values,
            errors: this.state.errors,
            touched: this.state.touched,
            dirty: this.state.dirty,
            valid: this.state.valid,
            submitting: this.state.submitting
        };
    }

    /**
     * Get a field control by key
     */
    getFieldControl(key: string): FormFieldControl | undefined {
        return this.fieldControls.get(key);
    }

    /**
     * Destroy the form and all field controls
     */
    destroy(): void {
        this.fieldControls.forEach(control => control.destroy());
        this.fieldControls.clear();
        super.destroy();
    }
}
```

## CSS Styles

Create `src/forms/styles/dynamic-form.css`:

```css
.dynamic-form {
    max-width: 600px;
}

.dynamic-form .form-title {
    margin-bottom: 1.5rem;
    font-size: 1.5rem;
    font-weight: 600;
}

.dynamic-form .form-fields {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.dynamic-form .form-fields.form-horizontal .form-field-wrapper {
    display: flex;
    align-items: flex-start;
    gap: 1rem;
}

.dynamic-form .form-fields.form-horizontal .form-field-wrapper .form-label {
    flex: 0 0 30%;
    padding-top: 0.375rem;
}

.dynamic-form .form-fields.form-horizontal .form-field-wrapper .form-field {
    flex: 1;
}

.dynamic-form .form-actions {
    display: flex;
    gap: 0.5rem;
    margin-top: 1.5rem;
    padding-top: 1rem;
    border-top: 1px solid #dee2e6;
}

.dynamic-form .btn {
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

.dynamic-form .btn:disabled {
    opacity: 0.65;
    cursor: not-allowed;
}

.dynamic-form .btn-primary {
    color: #fff;
    background-color: #0d6efd;
    border-color: #0d6efd;
}

.dynamic-form .btn-primary:hover:not(:disabled) {
    background-color: #0b5ed7;
    border-color: #0a58ca;
}

.dynamic-form .btn-secondary {
    color: #fff;
    background-color: #6c757d;
    border-color: #6c757d;
}

.dynamic-form .btn-secondary:hover:not(:disabled) {
    background-color: #5c636a;
    border-color: #565e64;
}

.dynamic-form .btn-outline-secondary {
    color: #6c757d;
    background-color: transparent;
    border-color: #6c757d;
}

.dynamic-form .btn-outline-secondary:hover:not(:disabled) {
    color: #fff;
    background-color: #6c757d;
}

.dynamic-form .spinner {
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
```

## Usage Example

```typescript
import { DynamicForm } from '@progalaxyelabs/stonescriptui-core';

const form = new DynamicForm('#contact-form', {
    title: 'Contact Us',
    config: {
        fields: [
            {
                key: 'name',
                type: 'text',
                label: 'Full Name',
                placeholder: 'Enter your name',
                validation: { required: true, minLength: 2 }
            },
            {
                key: 'email',
                type: 'email',
                label: 'Email Address',
                placeholder: 'you@example.com',
                validation: { required: true, email: true }
            },
            {
                key: 'message',
                type: 'textarea',
                label: 'Message',
                placeholder: 'How can we help?',
                rows: 5,
                validation: { required: true, minLength: 10 }
            }
        ],
        submitLabel: 'Send Message',
        showReset: true
    },
    events: {
        onSubmit: async (data) => {
            console.log('Form submitted:', data);
            await fetch('/api/contact', {
                method: 'POST',
                body: JSON.stringify(data)
            });
        },
        onChange: (data) => {
            console.log('Form changed:', data);
        }
    }
});

await form.init();
```

## Testing Checklist

1. [ ] Form renders all fields from config
2. [ ] Submit button triggers validation
3. [ ] Invalid fields show error messages
4. [ ] Reset button clears all fields
5. [ ] Cancel button triggers onCancel callback
6. [ ] Calculated fields update when dependencies change
7. [ ] `getValues()` returns all form data
8. [ ] `setValue()` updates a single field
9. [ ] `isValid()` returns correct validation state
10. [ ] Submitting state disables buttons
11. [ ] Form cleanup on destroy
