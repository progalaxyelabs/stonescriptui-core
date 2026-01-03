# Task 02: FormFieldControl Component

## Objective

Create a component that renders a single form field based on configuration. This is the atomic building block for all forms.

## File to Create

`src/forms/FormFieldControl.ts`

## Dependencies

- Uses types from `./types.ts` (created in Task 01)
- Extends the base `Component` class from `../Component.ts`

## Template File

Create `src/forms/templates/form-field.hbs`:

```handlebars
<div class="form-field {{className}} {{#if hasError}}has-error{{/if}}">
    {{#unless (eq type "hidden")}}
    {{#if showLabel}}
    <label for="{{fieldId}}" class="form-label">
        {{label}}
        {{#if required}}<span class="required">*</span>{{/if}}
    </label>
    {{/if}}
    {{/unless}}

    {{#switch type}}
        {{#case "text" "email" "password" "number" "date" "time"}}
        <input
            type="{{type}}"
            id="{{fieldId}}"
            name="{{key}}"
            class="form-control {{inputClassName}}"
            placeholder="{{placeholder}}"
            value="{{value}}"
            {{#if disabled}}disabled{{/if}}
            {{#if readonly}}readonly{{/if}}
            {{#if min}}min="{{min}}"{{/if}}
            {{#if max}}max="{{max}}"{{/if}}
            {{#if step}}step="{{step}}"{{/if}}
            {{#if minLength}}minlength="{{minLength}}"{{/if}}
            {{#if maxLength}}maxlength="{{maxLength}}"{{/if}}
            {{#if pattern}}pattern="{{pattern}}"{{/if}}
        />
        {{/case}}

        {{#case "textarea"}}
        <textarea
            id="{{fieldId}}"
            name="{{key}}"
            class="form-control {{inputClassName}}"
            placeholder="{{placeholder}}"
            rows="{{rows}}"
            {{#if disabled}}disabled{{/if}}
            {{#if readonly}}readonly{{/if}}
            {{#if minLength}}minlength="{{minLength}}"{{/if}}
            {{#if maxLength}}maxlength="{{maxLength}}"{{/if}}
        >{{value}}</textarea>
        {{/case}}

        {{#case "select"}}
        <select
            id="{{fieldId}}"
            name="{{key}}"
            class="form-select {{inputClassName}}"
            {{#if disabled}}disabled{{/if}}
        >
            {{#if placeholder}}
            <option value="">{{placeholder}}</option>
            {{/if}}
            {{#each options}}
            <option value="{{this.value}}" {{#if (eq this.value ../value)}}selected{{/if}} {{#if this.disabled}}disabled{{/if}}>
                {{this.label}}
            </option>
            {{/each}}
        </select>
        {{/case}}

        {{#case "checkbox"}}
        <div class="form-check">
            <input
                type="checkbox"
                id="{{fieldId}}"
                name="{{key}}"
                class="form-check-input {{inputClassName}}"
                {{#if value}}checked{{/if}}
                {{#if disabled}}disabled{{/if}}
            />
            <label class="form-check-label" for="{{fieldId}}">{{checkboxLabel}}</label>
        </div>
        {{/case}}

        {{#case "radio"}}
        {{#each options}}
        <div class="form-check">
            <input
                type="radio"
                id="{{../fieldId}}-{{@index}}"
                name="{{../key}}"
                class="form-check-input"
                value="{{this.value}}"
                {{#if (eq this.value ../value)}}checked{{/if}}
                {{#if ../disabled}}disabled{{/if}}
            />
            <label class="form-check-label" for="{{../fieldId}}-{{@index}}">{{this.label}}</label>
        </div>
        {{/each}}
        {{/case}}

        {{#case "file"}}
        <input
            type="file"
            id="{{fieldId}}"
            name="{{key}}"
            class="form-control {{inputClassName}}"
            {{#if accept}}accept="{{accept}}"{{/if}}
            {{#if multiple}}multiple{{/if}}
            {{#if disabled}}disabled{{/if}}
        />
        {{/case}}

        {{#case "hidden"}}
        <input type="hidden" id="{{fieldId}}" name="{{key}}" value="{{value}}" />
        {{/case}}

        {{#case "static"}}
        <div class="form-control-static {{inputClassName}}">{{value}}</div>
        {{/case}}
    {{/switch}}

    {{#if description}}
    <small class="form-text text-muted">{{description}}</small>
    {{/if}}

    {{#if hasError}}
    <div class="invalid-feedback d-block">{{errorMessage}}</div>
    {{/if}}
</div>
```

## Component Implementation

```typescript
import { Component, ComponentOptions, ComponentState } from '../Component';
import { FormFieldConfig, FieldValidation } from './types';
import Handlebars from 'handlebars';

// Register Handlebars helpers
Handlebars.registerHelper('eq', (a, b) => a === b);
Handlebars.registerHelper('switch', function(value, options) {
    this.switchValue = value;
    return options.fn(this);
});
Handlebars.registerHelper('case', function(...args) {
    const options = args.pop();
    const caseValues = args;
    if (caseValues.includes(this.switchValue)) {
        return options.fn(this);
    }
    return '';
});

interface FormFieldState extends ComponentState {
    value: any;
    error: string | null;
    touched: boolean;
    dirty: boolean;
}

export interface FormFieldControlOptions {
    config: FormFieldConfig;
    initialValue?: any;
    showLabel?: boolean;
    onValueChange?: (value: any) => void;
    onBlur?: () => void;
}

export class FormFieldControl extends Component<FormFieldState> {
    private fieldConfig: FormFieldConfig;
    private onValueChange?: (value: any) => void;
    private onBlurCallback?: () => void;
    private showLabel: boolean;

    constructor(selector: string, options: FormFieldControlOptions) {
        const initialValue = options.initialValue ??
            FormFieldControl.getDefaultValue(options.config);

        super(
            {
                selector,
                template: '/forms/templates/form-field.hbs'  // Will be loaded
            },
            {
                value: initialValue,
                error: null,
                touched: false,
                dirty: false
            }
        );

        this.fieldConfig = options.config;
        this.onValueChange = options.onValueChange;
        this.onBlurCallback = options.onBlur;
        this.showLabel = options.showLabel ?? true;
    }

    /**
     * Get default value based on field type and config
     */
    static getDefaultValue(config: FormFieldConfig): any {
        if (config.defaultValue !== undefined) {
            if (config.defaultValue === 'TODAY') {
                return new Date().toISOString().split('T')[0];
            }
            if (config.defaultValue === 'NOW') {
                return new Date().toTimeString().split(' ')[0].substring(0, 5);
            }
            return config.defaultValue;
        }

        // Type-based defaults
        switch (config.type) {
            case 'checkbox':
                return false;
            case 'number':
                return null;
            default:
                return '';
        }
    }

    /**
     * Transform state for template rendering
     */
    protected getData(): any {
        const { value, error, touched } = this.state;
        const config = this.fieldConfig;
        const validation = config.validation || {};

        return {
            // Field identification
            key: config.key,
            fieldId: `field-${config.key}`,
            type: config.type,

            // Display
            label: config.label,
            showLabel: this.showLabel && config.type !== 'hidden',
            placeholder: config.placeholder || '',
            description: config.description,
            className: config.className || '',
            inputClassName: error && touched ? 'is-invalid' : '',

            // Value
            value: value,
            checkboxLabel: config.label,  // For checkbox, label goes after input

            // Options for select/radio
            options: config.options || [],

            // Validation attributes
            required: validation.required,
            min: validation.min ?? config.type === 'number' ? undefined : undefined,
            max: validation.max,
            step: config.step,
            minLength: validation.minLength,
            maxLength: validation.maxLength,
            pattern: validation.pattern,

            // State
            disabled: config.disabled,
            readonly: config.readonly,
            hasError: !!error && touched,
            errorMessage: error,

            // Field-specific
            rows: config.rows || 3,
            accept: config.accept,
            multiple: config.multiple
        };
    }

    /**
     * Bind event listeners after render
     */
    protected bindEvents(): void {
        const fieldId = `field-${this.fieldConfig.key}`;
        const type = this.fieldConfig.type;

        if (type === 'hidden') return;

        // Input/change events
        if (type === 'checkbox') {
            this.addEventListener(`#${fieldId}`, 'change', (e) => {
                const target = e.target as HTMLInputElement;
                this.handleValueChange(target.checked);
            });
        } else if (type === 'radio') {
            // Radio buttons have multiple elements
            const radios = this.container?.querySelectorAll(`input[name="${this.fieldConfig.key}"]`);
            radios?.forEach((radio, index) => {
                this.addEventListener(`#${fieldId}-${index}`, 'change', (e) => {
                    const target = e.target as HTMLInputElement;
                    if (target.checked) {
                        this.handleValueChange(target.value);
                    }
                });
            });
        } else if (type === 'file') {
            this.addEventListener(`#${fieldId}`, 'change', (e) => {
                const target = e.target as HTMLInputElement;
                const files = target.files;
                this.handleValueChange(this.fieldConfig.multiple ? Array.from(files || []) : files?.[0]);
            });
        } else if (type === 'select') {
            this.addEventListener(`#${fieldId}`, 'change', (e) => {
                const target = e.target as HTMLSelectElement;
                this.handleValueChange(target.value);
            });
        } else if (type !== 'static') {
            // Text, number, email, password, textarea, date, time
            this.addEventListener(`#${fieldId}`, 'input', (e) => {
                const target = e.target as HTMLInputElement;
                let value: any = target.value;

                // Convert to number for number fields
                if (type === 'number' && value !== '') {
                    value = parseFloat(value);
                }

                this.handleValueChange(value);
            });
        }

        // Blur event for touched state
        if (type !== 'static' && type !== 'hidden') {
            this.addEventListener(`#${fieldId}`, 'blur', () => {
                this.handleBlur();
            });
        }
    }

    /**
     * Handle value changes
     */
    private handleValueChange(value: any): void {
        this.setState({
            value,
            dirty: true,
            error: this.validate(value)
        });

        this.onValueChange?.(value);
    }

    /**
     * Handle blur events
     */
    private handleBlur(): void {
        this.setState({ touched: true });
        this.onBlurCallback?.();
    }

    /**
     * Validate the current value
     */
    validate(value?: any): string | null {
        const val = value ?? this.state.value;
        const validation = this.fieldConfig.validation;

        if (!validation) return null;

        // Required validation
        if (validation.required) {
            if (val === null || val === undefined || val === '' ||
                (Array.isArray(val) && val.length === 0)) {
                return `${this.fieldConfig.label} is required`;
            }
        }

        // Skip other validations if empty and not required
        if (val === null || val === undefined || val === '') {
            return null;
        }

        // String validations
        if (typeof val === 'string') {
            if (validation.minLength && val.length < validation.minLength) {
                return `${this.fieldConfig.label} must be at least ${validation.minLength} characters`;
            }
            if (validation.maxLength && val.length > validation.maxLength) {
                return `${this.fieldConfig.label} must not exceed ${validation.maxLength} characters`;
            }
            if (validation.pattern && !new RegExp(validation.pattern).test(val)) {
                return `${this.fieldConfig.label} format is invalid`;
            }
            if (validation.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
                return 'Please enter a valid email address';
            }
        }

        // Number validations
        if (typeof val === 'number') {
            if (validation.min !== undefined && val < validation.min) {
                return `${this.fieldConfig.label} must be at least ${validation.min}`;
            }
            if (validation.max !== undefined && val > validation.max) {
                return `${this.fieldConfig.label} must not exceed ${validation.max}`;
            }
        }

        // Custom validation
        if (validation.custom) {
            return validation.custom(val, {});  // FormData passed by parent
        }

        return null;
    }

    // Public API

    getValue(): any {
        return this.state.value;
    }

    setValue(value: any): void {
        this.setState({ value, dirty: true });
    }

    setError(error: string | null): void {
        this.setState({ error });
    }

    markAsTouched(): void {
        this.setState({ touched: true });
    }

    reset(): void {
        this.setState({
            value: FormFieldControl.getDefaultValue(this.fieldConfig),
            error: null,
            touched: false,
            dirty: false
        });
    }

    isValid(): boolean {
        return !this.validate();
    }

    isDirty(): boolean {
        return this.state.dirty;
    }

    isTouched(): boolean {
        return this.state.touched;
    }
}
```

## CSS Styles

Create `src/forms/styles/form-field.css`:

```css
.form-field {
    margin-bottom: 1rem;
}

.form-field .form-label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: 500;
}

.form-field .required {
    color: #dc3545;
    margin-left: 0.25rem;
}

.form-field .form-control,
.form-field .form-select {
    display: block;
    width: 100%;
    padding: 0.375rem 0.75rem;
    font-size: 1rem;
    line-height: 1.5;
    color: #212529;
    background-color: #fff;
    border: 1px solid #ced4da;
    border-radius: 0.375rem;
    transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
}

.form-field .form-control:focus,
.form-field .form-select:focus {
    border-color: #86b7fe;
    outline: 0;
    box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.25);
}

.form-field .form-control.is-invalid,
.form-field .form-select.is-invalid {
    border-color: #dc3545;
}

.form-field .form-control.is-invalid:focus {
    box-shadow: 0 0 0 0.25rem rgba(220, 53, 69, 0.25);
}

.form-field .invalid-feedback {
    color: #dc3545;
    font-size: 0.875rem;
    margin-top: 0.25rem;
}

.form-field .form-text {
    display: block;
    margin-top: 0.25rem;
    font-size: 0.875rem;
    color: #6c757d;
}

.form-field .form-check {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding-left: 0;
}

.form-field .form-check-input {
    width: 1rem;
    height: 1rem;
    margin: 0;
}

.form-field .form-control-static {
    padding: 0.375rem 0;
    color: #212529;
}

.form-field.has-error .form-control,
.form-field.has-error .form-select {
    border-color: #dc3545;
}
```

## Export Updates

Update `src/forms/index.ts`:

```typescript
export * from './types';
export { FormFieldControl, FormFieldControlOptions } from './FormFieldControl';
```

## Testing Checklist

1. [ ] Component compiles without errors
2. [ ] Text input renders and captures value
3. [ ] Select dropdown shows options
4. [ ] Checkbox toggles correctly
5. [ ] Validation errors display on blur
6. [ ] Required field validation works
7. [ ] Email validation works
8. [ ] Number min/max validation works
9. [ ] `setValue()` updates the field
10. [ ] `getValue()` returns current value
11. [ ] `reset()` clears the field
