# StoneScriptUI Core - High Level Design

## Overview

StoneScriptUI Core is a lightweight TypeScript UI framework that brings back the simplicity of the jQuery module pattern, combined with modern tools like Handlebars templates, Vite, and TypeScript.

## Architecture

### Design Philosophy

**"Back to the Basics"**
- Simple module pattern like jQuery days, full control
- Handlebars templates (HTML in separate files, not JS strings)
- Modern TypeScript, Vite, ES modules
- No framework lock-in - use what you need

### Core Components

```
stonescriptui-core/
├── src/
│   ├── Component.ts           # Base class for class-based components
│   ├── createComponent.ts     # Factory for module pattern components
│   ├── index.ts              # Main exports
│   └── utils/
│       └── helpers.ts         # DOM, HTTP, async utilities
└── dist/                     # Built package
```

## Component Patterns

### 1. Module Pattern (createComponent)

**Philosophy:** jQuery-style module pattern with full control

**Features:**
- Factory function that returns component API
- Templates and styles loaded from external files
- State management with `setState()`
- Event binding with cleanup tracking
- Async initialization

**Usage:**
```typescript
const MyComponent = createComponent({
    template: '/path/to/template.hbs',
    styles: '/path/to/styles.css',
    initialState: { count: 0 },
    methods: {
        increment() {
            const state = this.getState();
            this.setState({ count: state.count + 1 });
        }
    }
});

await MyComponent.init('#container');
```

### 2. Class-Based Pattern (Component)

**Philosophy:** Object-oriented approach for complex components

**Features:**
- Abstract base class with lifecycle hooks
- Template and styles loaded from files
- Protected state management
- Event delegation
- Lifecycle: `onInit()`, `onReady()`, `onDestroy()`

**Usage:**
```typescript
class MyComponent extends Component<MyState> {
    constructor() {
        super({
            selector: '#container',
            template: '/path/to/template.hbs',
            styles: '/path/to/styles.css'
        }, initialState);
    }

    protected bindEvents(): void {
        this.addEventListener('.btn', 'click', () => {
            this.setState({ count: this.state.count + 1 });
        });
    }
}

const comp = new MyComponent();
await comp.init();
```

## Template System

### Handlebars Integration

**File-based templates:**
- Templates stored in `.hbs` files
- Styles stored in `.css` files
- Loaded via `fetch()` at runtime
- Compiled with Handlebars

**Features:**
- Variables: `{{name}}`
- Conditionals: `{{#if}}...{{/if}}`
- Loops: `{{#each}}...{{/each}}`
- HTML content: `{{{html}}}`
- Custom helpers supported

## Utility Functions

### DOM Helpers
- `dom.$()` - querySelector wrapper
- `dom.$$()` - querySelectorAll wrapper
- `dom.create()` - Create elements

### HTTP Helpers
- `http.get()`
- `http.post()`
- `http.put()`
- `http.delete()`

### Async Utilities
- `debounce()`
- `throttle()`

## Build System

### Vite Configuration

**Entry:** `src/index.ts`
**Output:** `dist/index.mjs` (ES module)
**Types:** `dist/index.d.ts` (TypeScript declarations)

**Build steps:**
1. TypeScript compilation (`tsc`)
2. Vite bundling (ES module)
3. Type declaration generation (`vite-plugin-dts`)

**External dependencies:**
- Handlebars (peer dependency)

## State Management

### Simple State Pattern

**Principles:**
- Immutable state updates
- Re-render on state change
- Automatic event cleanup

**Implementation:**
```typescript
setState(newState: Partial<T>): void {
    this.state = { ...this.state, ...newState };
    this.render();
}
```

## Event System

### Automatic Cleanup

**Features:**
- Event listeners tracked in array
- Automatic cleanup on re-render
- Manual cleanup on destroy

**Pattern:**
```typescript
this.addEventListener('.btn', 'click', handler);
// Automatically cleaned up on next render or destroy
```

## File Loading Strategy

### Runtime Template Loading

**Approach:** Fetch templates and styles at initialization
**Benefits:**
- HTML/CSS separate from JavaScript
- No build-time bundling needed
- Clean separation of concerns

**Implementation:**
```typescript
async function loadAssets(): Promise<void> {
    const response = await fetch(templatePath);
    const content = await response.text();
    this.template = Handlebars.compile(content);
}
```

## Package Distribution

### NPM Package Structure

**Published as:** `@progalaxyelabs/stonescriptui-core`

**Exports:**
- `Component` - Base class
- `createComponent` - Factory function
- `Handlebars` - Re-exported for convenience
- `dom`, `http`, `events`, `asyncUtils` - Utilities

**Package.json:**
```json
{
  "main": "./dist/index.mjs",
  "module": "./dist/index.mjs",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/index.mjs",
      "types": "./dist/index.d.ts"
    }
  }
}
```

## Type Safety

### TypeScript First

**Features:**
- Full TypeScript source
- Generated `.d.ts` files
- Generic component types
- Type-safe state management

**Example:**
```typescript
interface MyState {
    count: number;
}

const comp = createComponent<MyState>({
    initialState: { count: 0 }
});
```

## Design Decisions

### Why Module Pattern?

**Rationale:**
- Familiar to jQuery developers
- Simple mental model
- No magic, full control
- Easy to debug

### Why Handlebars?

**Rationale:**
- Mature, stable library
- Logic-less templates
- No JSX learning curve
- HTML stays in HTML files

### Why File-based Templates?

**Rationale:**
- Clean separation of concerns
- No HTML strings in JavaScript
- Better syntax highlighting
- Familiar to traditional web developers

### Why Vite?

**Rationale:**
- Fast dev server
- TypeScript compilation
- Modern build tool
- Great DX

## Performance Considerations

### Template Compilation

**Strategy:** Compile once, reuse many times
**Impact:** Templates compiled on first init, cached thereafter

### Event Delegation

**Strategy:** Track and cleanup all listeners
**Impact:** Prevents memory leaks

### Style Injection

**Strategy:** Inject styles once per component selector
**Impact:** Minimal DOM manipulation

## Future Considerations

### Potential Enhancements

1. **SSR Support** - Server-side rendering capability
2. **Virtual DOM** - Optional for performance optimization
3. **Dev Tools** - Browser extension for debugging
4. **Form System** - JSON-to-Form compilation (see docs/internal/tasks/)

### Non-Goals

- **Not a framework replacement** - Complement, don't compete
- **Not feature-bloated** - Stay lightweight
- **Not opinionated** - Developers choose their architecture
- **Not magic** - Everything should be explicit and debuggable
