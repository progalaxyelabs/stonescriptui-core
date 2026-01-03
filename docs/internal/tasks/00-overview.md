# StoneScriptUI Form System - Implementation Overview

## Goal

Create a **JSON-to-Form compiler** that generates HTML/CSS/JS forms from JSON configuration at **build time** using Vite/TypeScript. This is different from Angular's runtime interpretation approach - we compile forms ahead of time for smaller bundles and faster runtime.

## Architecture

```
form-config.json → Vite Plugin → Compiled .ts/.hbs files → Runtime Component
```

## Components to Build

| Component | Purpose | Priority |
|-----------|---------|----------|
| **FormFieldControl** | Single form field (input, select, textarea, etc.) | P0 |
| **DynamicForm** | Container that renders multiple FormFieldControls | P0 |
| **MasterDetailForm** | Header form + detail rows (invoices, orders) | P1 |
| **DataTable** | Display tabular data with actions | P1 |

## JSON Schema Design Principles

1. **Declarative** - Describe WHAT, not HOW
2. **Type-safe** - Full TypeScript support
3. **Minimal** - Only essential properties, sensible defaults
4. **Compile-time** - Generate code, don't interpret at runtime

## Reference Implementation

Based on MedStoreApp Angular components:
- `dynamic-form.ts` - Form container with validation
- `dynamic-form-field.ts` - Individual field rendering
- `master-detail-form.ts` - Header + line items pattern
- `table-layout.ts` - Data table with actions
- `tables-config.ts` - Configuration patterns

## Task Files

Execute in order:
1. `01-types-and-interfaces.md` - Define all TypeScript types
2. `02-form-field-control.md` - Single field component
3. `03-dynamic-form.md` - Form container component
4. `04-validation-system.md` - Validation logic
5. `05-master-detail-form.md` - Master-detail pattern
6. `06-data-table.md` - Table display component
7. `07-vite-plugin.md` - Build-time compilation (optional)

## File Structure After Implementation

```
stonescriptui-core/
├── src/
│   ├── forms/
│   │   ├── types.ts              # All form-related types
│   │   ├── FormFieldControl.ts   # Single field component
│   │   ├── DynamicForm.ts        # Form container
│   │   ├── MasterDetailForm.ts   # Master-detail pattern
│   │   ├── validation.ts         # Validation utilities
│   │   └── index.ts              # Form exports
│   ├── tables/
│   │   ├── types.ts              # Table-related types
│   │   ├── DataTable.ts          # Table component
│   │   └── index.ts              # Table exports
│   └── index.ts                  # Main exports (updated)
```
