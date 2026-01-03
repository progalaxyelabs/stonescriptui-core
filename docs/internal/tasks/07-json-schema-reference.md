# Task 07: JSON Schema Reference

## Objective

This document provides the complete JSON schema reference for form and table configurations. Use this as a reference when creating form/table JSON files.

## Form Field Schema

### Basic Field Structure

```json
{
    "key": "field_name",
    "type": "text",
    "label": "Field Label",
    "placeholder": "Enter value...",
    "defaultValue": "",
    "validation": {},
    "disabled": false,
    "readonly": false,
    "className": "",
    "description": "Help text"
}
```

### Field Types

| Type | Description | Extra Properties |
|------|-------------|------------------|
| `text` | Single-line text input | - |
| `number` | Numeric input | `step` |
| `email` | Email input with validation | - |
| `password` | Password input (masked) | - |
| `textarea` | Multi-line text | `rows` |
| `select` | Dropdown select | `options` |
| `checkbox` | Boolean checkbox | - |
| `radio` | Radio button group | `options` |
| `date` | Date picker | - |
| `time` | Time picker | - |
| `file` | File upload | `accept`, `multiple` |
| `hidden` | Hidden field | - |
| `static` | Read-only display | - |

### Validation Schema

```json
{
    "validation": {
        "required": true,
        "minLength": 2,
        "maxLength": 100,
        "min": 0,
        "max": 999,
        "pattern": "^[A-Za-z]+$",
        "email": true
    }
}
```

### Select/Radio Options

```json
{
    "options": [
        { "value": "option1", "label": "Option 1" },
        { "value": "option2", "label": "Option 2", "disabled": true }
    ]
}
```

### Calculated Fields

```json
{
    "key": "total",
    "type": "number",
    "label": "Total",
    "readonly": true,
    "calculatedFrom": ["quantity", "price"],
    "calculateFn": "(row) => row.quantity * row.price"
}
```

Note: `calculateFn` is stored as a string in JSON and must be evaluated at runtime.

## Complete Form Schema

```json
{
    "fields": [
        {
            "key": "name",
            "type": "text",
            "label": "Full Name",
            "placeholder": "Enter your name",
            "validation": { "required": true, "minLength": 2 }
        },
        {
            "key": "email",
            "type": "email",
            "label": "Email Address",
            "validation": { "required": true, "email": true }
        },
        {
            "key": "phone",
            "type": "text",
            "label": "Phone",
            "validation": { "pattern": "^[0-9]{10}$" }
        },
        {
            "key": "category",
            "type": "select",
            "label": "Category",
            "options": [
                { "value": "", "label": "Select category..." },
                { "value": "general", "label": "General Inquiry" },
                { "value": "support", "label": "Technical Support" },
                { "value": "sales", "label": "Sales" }
            ],
            "validation": { "required": true }
        },
        {
            "key": "message",
            "type": "textarea",
            "label": "Message",
            "rows": 5,
            "validation": { "required": true, "minLength": 20 }
        },
        {
            "key": "subscribe",
            "type": "checkbox",
            "label": "Subscribe to newsletter"
        }
    ],
    "submitLabel": "Send Message",
    "resetLabel": "Clear Form",
    "showReset": true,
    "showCancel": false,
    "layout": "vertical"
}
```

## Master-Detail Schema

```json
{
    "masterTitle": "Invoice Details",
    "detailTitle": "Line Items",
    "masterFields": [
        {
            "key": "invoice_number",
            "type": "text",
            "label": "Invoice #",
            "readonly": true
        },
        {
            "key": "invoice_date",
            "type": "date",
            "label": "Date",
            "defaultValue": "TODAY",
            "validation": { "required": true }
        },
        {
            "key": "vendor_id",
            "type": "select",
            "label": "Vendor",
            "options": [],
            "validation": { "required": true }
        },
        {
            "key": "notes",
            "type": "textarea",
            "label": "Notes",
            "rows": 3
        }
    ],
    "detailFields": [
        {
            "key": "item_name",
            "type": "text",
            "label": "Item",
            "validation": { "required": true }
        },
        {
            "key": "quantity",
            "type": "number",
            "label": "Qty",
            "defaultValue": 1,
            "validation": { "required": true, "min": 1 }
        },
        {
            "key": "unit_price",
            "type": "number",
            "label": "Unit Price",
            "step": 0.01,
            "validation": { "required": true, "min": 0 }
        },
        {
            "key": "discount_percent",
            "type": "number",
            "label": "Discount %",
            "defaultValue": 0,
            "validation": { "min": 0, "max": 100 }
        },
        {
            "key": "line_total",
            "type": "number",
            "label": "Total",
            "readonly": true,
            "calculatedFrom": ["quantity", "unit_price", "discount_percent"],
            "calculateFn": "(row) => row.quantity * row.unit_price * (1 - row.discount_percent / 100)"
        }
    ],
    "detailColumns": [
        { "key": "item_name", "label": "Item", "required": true },
        { "key": "quantity", "label": "Qty", "width": "80px", "required": true },
        { "key": "unit_price", "label": "Price", "width": "100px", "required": true },
        { "key": "discount_percent", "label": "Disc %", "width": "80px" },
        { "key": "line_total", "label": "Total", "width": "100px" }
    ],
    "totals": [
        {
            "key": "subtotal",
            "label": "Subtotal",
            "calculateFn": "(details) => details.reduce((sum, row) => sum + (row.line_total || 0), 0)",
            "format": "currency"
        },
        {
            "key": "tax",
            "label": "GST (18%)",
            "calculateFn": "(details) => details.reduce((sum, row) => sum + (row.line_total || 0), 0) * 0.18",
            "format": "currency"
        },
        {
            "key": "grand_total",
            "label": "Grand Total",
            "calculateFn": "(details) => details.reduce((sum, row) => sum + (row.line_total || 0), 0) * 1.18",
            "format": "currency"
        }
    ],
    "submitLabel": "Save Invoice",
    "showCancel": true
}
```

## Table Configuration Schema

```json
{
    "columns": [
        {
            "key": "id",
            "label": "ID",
            "sortable": true,
            "width": "60px",
            "type": "number"
        },
        {
            "key": "name",
            "label": "Name",
            "sortable": true,
            "type": "text"
        },
        {
            "key": "price",
            "label": "Price",
            "sortable": true,
            "type": "currency",
            "currencyCode": "INR"
        },
        {
            "key": "created_at",
            "label": "Created",
            "sortable": true,
            "type": "date"
        },
        {
            "key": "is_active",
            "label": "Status",
            "sortable": true,
            "type": "boolean",
            "trueLabel": "Active",
            "falseLabel": "Inactive"
        },
        {
            "key": "status",
            "label": "Order Status",
            "type": "status",
            "statusMap": {
                "pending": { "label": "Pending", "class": "badge-warning" },
                "completed": { "label": "Completed", "class": "badge-success" },
                "cancelled": { "label": "Cancelled", "class": "badge-danger" }
            }
        }
    ],
    "actions": [
        {
            "key": "edit",
            "label": "Edit",
            "className": "btn-outline-primary",
            "url": "/items/:id/edit"
        },
        {
            "key": "view",
            "label": "View",
            "className": "btn-outline-secondary",
            "url": "/items/:id"
        },
        {
            "key": "delete",
            "label": "Delete",
            "className": "btn-outline-danger",
            "confirm": "Are you sure you want to delete this item?"
        }
    ],
    "pagination": true,
    "pageSize": 10,
    "pageSizeOptions": [10, 25, 50, 100],
    "searchable": true,
    "sortable": true,
    "striped": true,
    "hover": true,
    "bordered": false,
    "compact": false,
    "emptyMessage": "No items found",
    "rowIdKey": "id"
}
```

## Default Values

### Special Default Values

| Value | Description | Field Types |
|-------|-------------|-------------|
| `"TODAY"` | Current date (YYYY-MM-DD) | `date` |
| `"NOW"` | Current time (HH:MM) | `time` |

### Example

```json
{
    "key": "created_date",
    "type": "date",
    "label": "Created Date",
    "defaultValue": "TODAY"
}
```

## URL Patterns in Actions

For table actions, URLs support placeholder patterns:

| Pattern | Replacement |
|---------|-------------|
| `:id` | Row's ID value |
| `:key` | Row's value for `key` column |

### Example

```json
{
    "key": "edit",
    "label": "Edit",
    "url": "/admin/items/:id/update"
}
```

For row `{ id: 123, name: "Product" }`, generates URL: `/admin/items/123/update`

## Conditional Actions

Actions can have conditions that determine visibility:

```json
{
    "key": "approve",
    "label": "Approve",
    "className": "btn-success",
    "condition": "(row) => row.status === 'pending'"
}
```

Note: `condition` is stored as a string and evaluated at runtime.

## File Structure Example

```
project/
├── forms/
│   ├── contact-form.json
│   ├── login-form.json
│   └── invoice-form.json
├── tables/
│   ├── products-table.json
│   └── orders-table.json
└── src/
    └── pages/
        ├── contact.ts
        └── products.ts
```

## Loading JSON Configs

```typescript
// Load form config
const formConfig = await fetch('/forms/contact-form.json').then(r => r.json());

// Parse calculateFn strings into functions
formConfig.fields.forEach(field => {
    if (field.calculateFn && typeof field.calculateFn === 'string') {
        field.calculateFn = eval(field.calculateFn);
    }
});

const form = new DynamicForm('#contact-form', {
    config: formConfig
});
```

## TypeScript Type Safety

For TypeScript projects, define types:

```typescript
// types/forms.ts
import { FormConfig, FormFieldConfig } from '@progalaxyelabs/stonescriptui-core';

export interface ContactFormData {
    name: string;
    email: string;
    phone?: string;
    category: string;
    message: string;
    subscribe: boolean;
}

// Usage with type safety
const form = new DynamicForm<ContactFormData>('#form', { config });
const data = form.getValues(); // Typed as ContactFormData
```

## Best Practices

1. **Keep configs in separate files** - Easy to edit and version control
2. **Use meaningful keys** - `customer_name` not `cn`
3. **Always set labels** - Even if using placeholders
4. **Validate required fields** - Don't assume client-side validation
5. **Use appropriate field types** - `email` not `text` for emails
6. **Set reasonable defaults** - Pre-fill common values
7. **Order fields logically** - Most important first
8. **Group related fields** - Using CSS classes or sections
