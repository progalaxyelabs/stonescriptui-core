import Handlebars from 'handlebars';

export interface ModuleComponentOptions<T = any> {
    template: string;  // File path relative to component (e.g., './MyComponent.hbs')
    styles?: string;   // File path relative to component (e.g., './MyComponent.css')
    initialState?: T;
    methods?: Record<string, Function>;
}

/**
 * Create a component using the module pattern
 * Returns an object with init, destroy, and custom methods
 */
export function createComponent<T extends Record<string, any>>(
    options: ModuleComponentOptions<T>
) {
    let container: HTMLElement | null = null;
    let state: T = (options.initialState || {}) as T;
    let template: HandlebarsTemplateDelegate | null = null;
    let templateContent: string | null = null;
    let stylesContent: string | null = null;
    const eventListeners: Array<{
        element: HTMLElement;
        event: string;
        handler: EventListener;
    }> = [];

    /**
     * Load template and styles from files
     */
    async function loadAssets(): Promise<void> {
        // Load template
        const templateResponse = await fetch(options.template);
        if (!templateResponse.ok) {
            throw new Error(`Failed to load template: ${options.template}`);
        }
        templateContent = await templateResponse.text();
        template = Handlebars.compile(templateContent);

        // Load styles if provided
        if (options.styles) {
            const stylesResponse = await fetch(options.styles);
            if (!stylesResponse.ok) {
                throw new Error(`Failed to load styles: ${options.styles}`);
            }
            stylesContent = await stylesResponse.text();
        }
    }

    /**
     * Initialize the component
     */
    async function init(selector: string): Promise<void> {
        container = document.querySelector(selector);

        if (!container) {
            throw new Error(`Container not found: ${selector}`);
        }

        // Load template and styles
        await loadAssets();

        // Inject styles
        if (stylesContent) {
            injectStyles(stylesContent, selector);
        }

        // Initial render
        render();
    }

    /**
     * Update state and re-render
     */
    function setState(newState: Partial<T>): void {
        state = { ...state, ...newState };
        render();
    }

    /**
     * Get current state
     */
    function getState(): T {
        return state;
    }

    /**
     * Render the component
     */
    function render(): void {
        if (!container || !template) return;

        // Clear old event listeners
        clearEventListeners();

        // Render template
        container.innerHTML = template(state);
    }

    /**
     * Add event listener with cleanup tracking
     */
    function addEventListener(
        selector: string,
        event: string,
        handler: EventListener
    ): void {
        if (!container) return;

        const element = container.querySelector(selector) as HTMLElement;
        if (!element) {
            console.warn(`Element not found: ${selector}`);
            return;
        }

        element.addEventListener(event, handler);
        eventListeners.push({ element, event, handler });
    }

    /**
     * Clear all event listeners
     */
    function clearEventListeners(): void {
        eventListeners.forEach(({ element, event, handler }) => {
            element.removeEventListener(event, handler);
        });
        eventListeners.length = 0;
    }

    /**
     * Inject styles
     */
    function injectStyles(styles: string, selector: string): void {
        const styleId = `style-${selector.replace(/[^a-z0-9]/gi, '-')}`;

        if (document.getElementById(styleId)) {
            return;
        }

        const styleElement = document.createElement('style');
        styleElement.id = styleId;
        styleElement.textContent = styles;
        document.head.appendChild(styleElement);
    }

    /**
     * Destroy the component
     */
    function destroy(): void {
        clearEventListeners();

        if (container) {
            container.innerHTML = '';
        }
    }

    // Build the public API
    const api: any = {
        init,
        destroy,
        setState,
        getState,
        render,
        on: addEventListener,
    };

    // Add custom methods
    if (options.methods) {
        Object.keys(options.methods).forEach(key => {
            api[key] = options.methods![key].bind({
                setState,
                getState,
                render,
                addEventListener,
            });
        });
    }

    return api;
}
