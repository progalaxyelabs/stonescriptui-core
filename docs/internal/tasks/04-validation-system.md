# Task 04: Validation System

## Objective

Create a standalone validation utility module that can be used by form components. This extracts validation logic into reusable functions.

## File to Create

`src/forms/validation.ts`

## Implementation

```typescript
import { FieldValidation, FormFieldConfig } from './types';

/**
 * Validation result type
 */
export interface ValidationResult {
    valid: boolean;
    error: string | null;
}

/**
 * Built-in validators
 */
export const validators = {
    /**
     * Check if value is present (not null, undefined, empty string, or empty array)
     */
    required(value: any, fieldLabel: string): ValidationResult {
        const isEmpty =
            value === null ||
            value === undefined ||
            value === '' ||
            (Array.isArray(value) && value.length === 0);

        return {
            valid: !isEmpty,
            error: isEmpty ? `${fieldLabel} is required` : null
        };
    },

    /**
     * Check minimum string length
     */
    minLength(value: string, minLength: number, fieldLabel: string): ValidationResult {
        if (typeof value !== 'string') {
            return { valid: true, error: null };
        }

        const valid = value.length >= minLength;
        return {
            valid,
            error: valid ? null : `${fieldLabel} must be at least ${minLength} characters`
        };
    },

    /**
     * Check maximum string length
     */
    maxLength(value: string, maxLength: number, fieldLabel: string): ValidationResult {
        if (typeof value !== 'string') {
            return { valid: true, error: null };
        }

        const valid = value.length <= maxLength;
        return {
            valid,
            error: valid ? null : `${fieldLabel} must not exceed ${maxLength} characters`
        };
    },

    /**
     * Check minimum number value
     */
    min(value: number, min: number, fieldLabel: string): ValidationResult {
        if (typeof value !== 'number' || isNaN(value)) {
            return { valid: true, error: null };
        }

        const valid = value >= min;
        return {
            valid,
            error: valid ? null : `${fieldLabel} must be at least ${min}`
        };
    },

    /**
     * Check maximum number value
     */
    max(value: number, max: number, fieldLabel: string): ValidationResult {
        if (typeof value !== 'number' || isNaN(value)) {
            return { valid: true, error: null };
        }

        const valid = value <= max;
        return {
            valid,
            error: valid ? null : `${fieldLabel} must not exceed ${max}`
        };
    },

    /**
     * Check regex pattern
     */
    pattern(value: string, pattern: string, fieldLabel: string): ValidationResult {
        if (typeof value !== 'string' || value === '') {
            return { valid: true, error: null };
        }

        const valid = new RegExp(pattern).test(value);
        return {
            valid,
            error: valid ? null : `${fieldLabel} format is invalid`
        };
    },

    /**
     * Check email format
     */
    email(value: string, fieldLabel: string): ValidationResult {
        if (typeof value !== 'string' || value === '') {
            return { valid: true, error: null };
        }

        // Simple email regex - covers most cases
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const valid = emailRegex.test(value);

        return {
            valid,
            error: valid ? null : 'Please enter a valid email address'
        };
    },

    /**
     * Check URL format
     */
    url(value: string, fieldLabel: string): ValidationResult {
        if (typeof value !== 'string' || value === '') {
            return { valid: true, error: null };
        }

        try {
            new URL(value);
            return { valid: true, error: null };
        } catch {
            return { valid: false, error: 'Please enter a valid URL' };
        }
    },

    /**
     * Check if value is a valid number
     */
    numeric(value: any, fieldLabel: string): ValidationResult {
        if (value === '' || value === null || value === undefined) {
            return { valid: true, error: null };
        }

        const valid = !isNaN(Number(value));
        return {
            valid,
            error: valid ? null : `${fieldLabel} must be a valid number`
        };
    },

    /**
     * Check if value is an integer
     */
    integer(value: any, fieldLabel: string): ValidationResult {
        if (value === '' || value === null || value === undefined) {
            return { valid: true, error: null };
        }

        const num = Number(value);
        const valid = !isNaN(num) && Number.isInteger(num);

        return {
            valid,
            error: valid ? null : `${fieldLabel} must be a whole number`
        };
    },

    /**
     * Check date is not in the past
     */
    futureDate(value: string, fieldLabel: string): ValidationResult {
        if (!value) {
            return { valid: true, error: null };
        }

        const date = new Date(value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const valid = date >= today;
        return {
            valid,
            error: valid ? null : `${fieldLabel} must be today or a future date`
        };
    },

    /**
     * Check date is not in the future
     */
    pastDate(value: string, fieldLabel: string): ValidationResult {
        if (!value) {
            return { valid: true, error: null };
        }

        const date = new Date(value);
        const today = new Date();
        today.setHours(23, 59, 59, 999);

        const valid = date <= today;
        return {
            valid,
            error: valid ? null : `${fieldLabel} must be today or a past date`
        };
    }
};

/**
 * Validate a single field value against its validation config
 */
export function validateField(
    value: any,
    fieldConfig: FormFieldConfig,
    formData?: Record<string, any>
): string | null {
    const validation = fieldConfig.validation;
    const label = fieldConfig.label;

    if (!validation) {
        return null;
    }

    // Required check first
    if (validation.required) {
        const result = validators.required(value, label);
        if (!result.valid) {
            return result.error;
        }
    }

    // Skip other validations if value is empty and not required
    if (value === null || value === undefined || value === '') {
        return null;
    }

    // String validations
    if (typeof value === 'string') {
        if (validation.minLength !== undefined) {
            const result = validators.minLength(value, validation.minLength, label);
            if (!result.valid) return result.error;
        }

        if (validation.maxLength !== undefined) {
            const result = validators.maxLength(value, validation.maxLength, label);
            if (!result.valid) return result.error;
        }

        if (validation.pattern) {
            const result = validators.pattern(value, validation.pattern, label);
            if (!result.valid) return result.error;
        }

        if (validation.email) {
            const result = validators.email(value, label);
            if (!result.valid) return result.error;
        }
    }

    // Number validations
    if (typeof value === 'number') {
        if (validation.min !== undefined) {
            const result = validators.min(value, validation.min, label);
            if (!result.valid) return result.error;
        }

        if (validation.max !== undefined) {
            const result = validators.max(value, validation.max, label);
            if (!result.valid) return result.error;
        }
    }

    // Custom validation
    if (validation.custom) {
        const customError = validation.custom(value, formData || {});
        if (customError) {
            return customError;
        }
    }

    return null;
}

/**
 * Validate all fields in a form
 */
export function validateForm(
    values: Record<string, any>,
    fields: FormFieldConfig[]
): Record<string, string> {
    const errors: Record<string, string> = {};

    fields.forEach(field => {
        const error = validateField(values[field.key], field, values);
        if (error) {
            errors[field.key] = error;
        }
    });

    return errors;
}

/**
 * Check if form is valid (no errors)
 */
export function isFormValid(
    values: Record<string, any>,
    fields: FormFieldConfig[]
): boolean {
    return Object.keys(validateForm(values, fields)).length === 0;
}

/**
 * Create a custom validator function
 */
export function createValidator(
    validatorFn: (value: any) => boolean,
    errorMessage: string
): (value: any, formData: Record<string, any>) => string | null {
    return (value) => {
        return validatorFn(value) ? null : errorMessage;
    };
}

/**
 * Compose multiple validators into one
 */
export function composeValidators(
    ...validatorFns: Array<(value: any, formData: Record<string, any>) => string | null>
): (value: any, formData: Record<string, any>) => string | null {
    return (value, formData) => {
        for (const validator of validatorFns) {
            const error = validator(value, formData);
            if (error) {
                return error;
            }
        }
        return null;
    };
}

/**
 * Cross-field validation: Check if field matches another field
 */
export function matchesField(
    otherFieldKey: string,
    errorMessage?: string
): (value: any, formData: Record<string, any>) => string | null {
    return (value, formData) => {
        const otherValue = formData[otherFieldKey];
        if (value !== otherValue) {
            return errorMessage || `Value must match ${otherFieldKey}`;
        }
        return null;
    };
}

/**
 * Cross-field validation: Check if date is after another date field
 */
export function dateAfterField(
    otherFieldKey: string,
    errorMessage?: string
): (value: any, formData: Record<string, any>) => string | null {
    return (value, formData) => {
        if (!value) return null;

        const otherValue = formData[otherFieldKey];
        if (!otherValue) return null;

        const date = new Date(value);
        const otherDate = new Date(otherValue);

        if (date <= otherDate) {
            return errorMessage || `Date must be after ${otherFieldKey}`;
        }
        return null;
    };
}

/**
 * Conditional validation: Only validate if condition is met
 */
export function validateIf(
    condition: (formData: Record<string, any>) => boolean,
    validator: (value: any, formData: Record<string, any>) => string | null
): (value: any, formData: Record<string, any>) => string | null {
    return (value, formData) => {
        if (!condition(formData)) {
            return null;
        }
        return validator(value, formData);
    };
}
```

## Export Updates

Update `src/forms/index.ts`:

```typescript
export * from './types';
export { FormFieldControl, FormFieldControlOptions } from './FormFieldControl';
export { DynamicForm, DynamicFormOptions } from './DynamicForm';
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

## Usage Examples

### Basic Field Validation

```typescript
import { validateField } from '@progalaxyelabs/stonescriptui-core';

const fieldConfig = {
    key: 'email',
    type: 'email',
    label: 'Email',
    validation: { required: true, email: true }
};

const error = validateField('invalid-email', fieldConfig);
// Returns: 'Please enter a valid email address'

const noError = validateField('user@example.com', fieldConfig);
// Returns: null
```

### Form-Level Validation

```typescript
import { validateForm, isFormValid } from '@progalaxyelabs/stonescriptui-core';

const fields = [
    { key: 'name', type: 'text', label: 'Name', validation: { required: true } },
    { key: 'age', type: 'number', label: 'Age', validation: { min: 18 } }
];

const values = { name: '', age: 15 };
const errors = validateForm(values, fields);
// Returns: { name: 'Name is required', age: 'Age must be at least 18' }

const valid = isFormValid(values, fields);
// Returns: false
```

### Custom Validators

```typescript
import { createValidator, composeValidators } from '@progalaxyelabs/stonescriptui-core';

// Simple custom validator
const noSpaces = createValidator(
    (value) => !/\s/.test(value),
    'Value cannot contain spaces'
);

// Compose multiple validators
const usernameValidator = composeValidators(
    createValidator((v) => v.length >= 3, 'Username must be at least 3 characters'),
    createValidator((v) => /^[a-z0-9_]+$/.test(v), 'Username can only contain lowercase letters, numbers, and underscores'),
    noSpaces
);

// Use in field config
const usernameField = {
    key: 'username',
    type: 'text',
    label: 'Username',
    validation: {
        required: true,
        custom: usernameValidator
    }
};
```

### Cross-Field Validation

```typescript
import { matchesField, dateAfterField, validateIf } from '@progalaxyelabs/stonescriptui-core';

// Password confirmation
const confirmPasswordField = {
    key: 'confirmPassword',
    type: 'password',
    label: 'Confirm Password',
    validation: {
        required: true,
        custom: matchesField('password', 'Passwords must match')
    }
};

// End date must be after start date
const endDateField = {
    key: 'endDate',
    type: 'date',
    label: 'End Date',
    validation: {
        custom: dateAfterField('startDate', 'End date must be after start date')
    }
};

// Conditional validation
const companyField = {
    key: 'company',
    type: 'text',
    label: 'Company Name',
    validation: {
        custom: validateIf(
            (formData) => formData.accountType === 'business',
            createValidator((v) => !!v, 'Company name is required for business accounts')
        )
    }
};
```

## Testing Checklist

1. [ ] `validators.required` correctly identifies empty values
2. [ ] `validators.minLength` validates string length
3. [ ] `validators.maxLength` validates string length
4. [ ] `validators.min` validates number minimum
5. [ ] `validators.max` validates number maximum
6. [ ] `validators.email` validates email format
7. [ ] `validators.pattern` validates regex patterns
8. [ ] `validateField` runs all configured validators
9. [ ] `validateForm` validates all fields
10. [ ] `isFormValid` returns correct boolean
11. [ ] `createValidator` creates working validators
12. [ ] `composeValidators` chains validators correctly
13. [ ] `matchesField` compares fields correctly
14. [ ] `dateAfterField` compares dates correctly
15. [ ] `validateIf` conditionally validates
