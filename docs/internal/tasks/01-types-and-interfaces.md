# Task 01: Types and Interfaces

## Objective

Create all TypeScript types and interfaces for the form system in a single `types.ts` file.

## File to Create

`src/forms/types.ts`

## Instructions

Create the following types. Copy them exactly as shown.

### 1. Field Types Enum

```typescript
export type FieldType =
    | 'text'
    | 'number'
    | 'email'
    | 'password'
    | 'textarea'
    | 'select'
    | 'checkbox'
    | 'radio'
    | 'date'
    | 'time'
    | 'file'
    | 'hidden'
    | 'static';  // Read-only display field
```

### 2. Select Option Interface

```typescript
export interface SelectOption {
    value: string | number;
    label: string;
    disabled?: boolean;
}
```

### 3. Field Validation Interface

```typescript
export interface FieldValidation {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    min?: number;           // For number fields
    max?: number;           // For number fields
    pattern?: string;       // Regex pattern
    email?: boolean;        // Email format validation
    custom?: (value: any, formData: Record<string, any>) => string | null;  // Return error message or null
}
```

### 4. Form Field Configuration

```typescript
export interface FormFieldConfig {
    key: string;                    // Unique field identifier
    type: FieldType;
    label: string;
    placeholder?: string;
    defaultValue?: any;             // Supports 'TODAY', 'NOW' special values for date/time
    options?: SelectOption[];       // For select, radio fields
    validation?: FieldValidation;
    disabled?: boolean;
    readonly?: boolean;
    className?: string;             // Additional CSS classes
    description?: string;           // Help text below field

    // Number field specific
    step?: number;

    // Textarea specific
    rows?: number;

    // File field specific
    accept?: string;                // e.g., '.jpg,.png,.pdf'
    multiple?: boolean;

    // Calculated field (value derived from other fields)
    calculatedFrom?: string[];      // Keys of fields that trigger recalculation
    calculateFn?: (formData: Record<string, any>) => any;
}
```

### 5. Form Configuration

```typescript
export interface FormConfig {
    fields: FormFieldConfig[];
    submitLabel?: string;           // Default: 'Submit'
    resetLabel?: string;            // Default: 'Reset'
    cancelLabel?: string;           // Default: 'Cancel'
    showReset?: boolean;            // Default: false
    showCancel?: boolean;           // Default: false
    layout?: 'vertical' | 'horizontal';  // Default: 'vertical'
}
```

### 6. Form State

```typescript
export interface FormState {
    values: Record<string, any>;
    errors: Record<string, string>;
    touched: Record<string, boolean>;
    dirty: boolean;
    valid: boolean;
    submitting: boolean;
}
```

### 7. Form Events

```typescript
export interface FormEvents {
    onSubmit?: (data: Record<string, any>) => void | Promise<void>;
    onReset?: () => void;
    onCancel?: () => void;
    onChange?: (data: Record<string, any>) => void;
    onFieldChange?: (field: string, value: any) => void;
}
```

### 8. Master-Detail Types

```typescript
export interface DetailRecord {
    _tempId: string;                // Temporary ID for tracking before save
    [key: string]: any;
}

export interface MasterDetailConfig {
    masterTitle: string;
    detailTitle: string;
    masterFields: FormFieldConfig[];
    detailFields: FormFieldConfig[];
    detailColumns: string[];        // Which detail fields to show in table
}

export interface MasterDetailState {
    master: Record<string, any>;
    details: DetailRecord[];
}
```

## Validation

After creating the file, verify:
1. No TypeScript compilation errors
2. All types are exported
3. File is located at `src/forms/types.ts`

## Export from Index

Create `src/forms/index.ts`:

```typescript
export * from './types';
```

Update `src/index.ts` to add:

```typescript
// Forms
export * from './forms';
```
