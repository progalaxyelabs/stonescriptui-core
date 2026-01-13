# StoneScriptUI Core - AI Development Guide

## Project Summary

`@progalaxyelabs/stonescriptui-core` is a lightweight TypeScript UI framework (~5KB) designed for developers who prefer explicit control over framework magic. It provides three main patterns:

1. **Module Pattern** - `createComponent()` factory for simple, functional components
2. **Class-Based** - `Component` base class for complex, stateful components
3. **Built-in Features** - Router (hash/history), Store (reactive state), Utilities (DOM/HTTP/async)

## Quick File Map

```
src/
├── Component.ts        # Abstract base class for class-based components
├── createComponent.ts  # Factory for module pattern components
├── Router.ts          # Client-side router with guards & lazy loading
├── Store.ts           # Reactive state management
├── utils/helpers.ts   # DOM, HTTP, async utilities
└── index.ts           # Main exports
```

## Key Design Principles

1. **No Magic** - All behavior is explicit and traceable
2. **jQuery Familiar** - Module pattern feels like jQuery for easy adoption
3. **TypeScript First** - Full type safety throughout
4. **Separation of Concerns** - HTML in `.hbs` files, CSS in `.css` files, logic in TS
5. **Lightweight** - Single responsibility, minimal dependencies

## Development Workflow

### Build

```bash
npm run build        # Full build: tsc + vite
npm run dev         # Watch mode for development
```

### Dependencies

- **Peer:** `handlebars` (must be installed by users)
- **Dev:** `typescript`, `vite`, `vite-plugin-dts`, `@types/node`

### Key Files

- `package.json` - Name: `@progalaxyelabs/stonescriptui-core`, version: `0.1.0`
- `vite.config.ts` - Bundles to ESM with types via `vite-plugin-dts`
- `tsconfig.json` - TypeScript configuration

## Component Patterns

### Module Pattern (Recommended for Simple Components)

```typescript
const MyComponent = createComponent({
    template: string,      // Handlebars template
    styles?: string,       // CSS string or loaded from file
    initialState: object,  // Initial state object
    methods: {
        customMethod() {
            const state = this.getState();
            this.setState({ /* new state */ });
        }
    }
});

await MyComponent.init('#selector');
MyComponent.on('.btn', 'click', handler);
MyComponent.destroy();
```

### Class-Based Pattern (Recommended for Complex Components)

```typescript
class MyComponent extends Component<MyState> {
    constructor() {
        super(
            { selector: '#app', template: '...', styles: '...' },
            { /* initialState */ }
        );
    }

    protected bindEvents(): void {
        this.addEventListener('.btn', 'click', this.handleClick);
    }

    private handleClick = () => {
        this.setState({ /* updates */ });
    };
}

const comp = new MyComponent();
await comp.init();
```

## Router Usage

```typescript
const router = new Router({ mode: 'hash' }); // or 'history'
// Router starts automatically on instantiation

router.register('/home', {
    handler: (params) => {
        // Route handler
    },
    guards: [authGuard]
});

router.navigate('/home');
```

## State Management (Store)

```typescript
interface AppState {
    user: { id: number } | null;
    items: any[];
}

const store = new Store<AppState>({ user: null, items: [] });

const unsubscribe = store.subscribe('user', (user) => {
    console.log('User updated:', user);
});

store.set('user', { id: 1 });
unsubscribe();
```

## Common Patterns

### Template Loading

Templates are loaded at runtime via `fetch()`. Users can:
1. Pass inline templates: `template: '<div>...</div>'`
2. Load from files: `template: await fetch('/path.hbs').then(r => r.text())`
3. Use relative paths during development

### Event Cleanup

Events are tracked and automatically cleaned up on:
- Component re-render
- Component destroy
- Manual removal with returned unsubscribe function

### Styling

Styles can be:
1. Inline: `styles: '.btn { color: blue; }'`
2. Loaded: `styles: await fetch('/path.css').then(r => r.text())`
3. Scoped to component selector to avoid conflicts

## Testing Considerations

- Components can be initialized in test DOM: `document.body.innerHTML = '<div id="test"></div>'`
- Use `jest` or `vitest` for unit testing
- Mock `fetch()` for template/style loading in tests
- Verify state changes trigger re-renders

## Publishing (NPM)

The package is published as `@progalaxyelabs/stonescriptui-core`:

1. Update version in `package.json`
2. Run `npm run build` to generate `dist/`
3. Run `npm publish` (configured via `.npmrc`)

See `PUBLISHING.md` for detailed workflow.

## Common Pitfalls

1. **Forgetting `await init()`** - Components initialize asynchronously
2. **Not cleaning up events** - Always call `destroy()` or unsubscribe
3. **Mutating state directly** - Use `setState()` to trigger re-renders
4. **Template variables in JS** - Keep HTML in Handlebars files
5. **Memory leaks** - Component properly cleans up all listeners

## Performance Tips

1. Cache compiled templates - Avoid re-compiling the same template
2. Use event delegation - Attach listeners to parent, not each element
3. Batch state updates - Multiple `setState()` calls in one event handler
4. Lazy load routes - Use `lazy:` in router config
5. Minimize re-renders - Only update state when necessary

## Architecture Resources

- **[HLD.md](./HLD.md)** - Complete architecture documentation
- **[CHANGELOG.md](./CHANGELOG.md)** - Version history and changes
- **[NEXT-STEPS.md](./NEXT-STEPS.md)** - Future roadmap

## Support & Issues

For bugs, feature requests, or questions:
1. Check existing issues in repository
2. Review HLD.md for design decisions
3. File issue with minimal reproduction case
