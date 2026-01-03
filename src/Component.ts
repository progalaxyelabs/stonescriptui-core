import Handlebars from 'handlebars';

export interface ComponentOptions {
    selector: string;
    template?: string;      // Inline template content or file path (if starts with / or ./)
    templateUrl?: string;   // Deprecated: use template with file path instead
    styles?: string;        // Inline styles content or file path (if starts with / or ./)
    stylesUrl?: string;     // Deprecated: use styles with file path instead
}

export interface ComponentState {
    [key: string]: any;
}

export abstract class Component<T extends ComponentState = ComponentState> {
    protected container: HTMLElement | null = null;
    protected state: T;
    protected template: HandlebarsTemplateDelegate | null = null;
    protected eventListeners: Array<{
        element: HTMLElement;
        event: string;
        handler: EventListener;
    }> = [];

    constructor(
        protected options: ComponentOptions,
        initialState: T
    ) {
        this.state = initialState;
    }

    /**
     * Initialize the component
     */
    async init(selector?: string): Promise<void> {
        const target = selector || this.options.selector;
        this.container = document.querySelector(target);

        if (!this.container) {
            throw new Error(`Component container not found: ${target}`);
        }

        // Load template
        if (this.options.template) {
            // Check if it's a file path
            if (this.isFilePath(this.options.template)) {
                const templateSource = await this.loadTemplate(this.options.template);
                this.template = Handlebars.compile(templateSource);
            } else {
                this.template = Handlebars.compile(this.options.template);
            }
        } else if (this.options.templateUrl) {
            const templateSource = await this.loadTemplate(this.options.templateUrl);
            this.template = Handlebars.compile(templateSource);
        }

        // Load and inject styles
        let stylesContent: string | undefined;
        if (this.options.styles) {
            // Check if it's a file path
            if (this.isFilePath(this.options.styles)) {
                stylesContent = await this.loadStyles(this.options.styles);
            } else {
                stylesContent = this.options.styles;
            }
        } else if (this.options.stylesUrl) {
            stylesContent = await this.loadStyles(this.options.stylesUrl);
        }

        if (stylesContent) {
            this.injectStyles(stylesContent);
        }

        // Call lifecycle hook
        this.onInit();

        // Initial render
        this.render();

        // Bind events
        this.bindEvents();

        // Call lifecycle hook
        this.onReady();
    }

    /**
     * Check if a string is a file path
     */
    private isFilePath(str: string): boolean {
        return str.startsWith('/') || str.startsWith('./') || str.startsWith('../');
    }

    /**
     * Load styles from URL
     */
    private async loadStyles(url: string): Promise<string> {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to load styles: ${url}`);
        }
        return response.text();
    }

    /**
     * Update component state and re-render
     */
    protected setState(newState: Partial<T>): void {
        this.state = { ...this.state, ...newState };
        this.render();
        this.bindEvents();
    }

    /**
     * Get current state
     */
    protected getState(): T {
        return this.state;
    }

    /**
     * Render the component
     */
    protected render(): void {
        if (!this.container || !this.template) {
            return;
        }

        // Clear old event listeners
        this.clearEventListeners();

        // Render template with state
        this.container.innerHTML = this.template(this.getData());

        // Call lifecycle hook
        this.onRender();
    }

    /**
     * Get data for template rendering
     * Override this to transform state before rendering
     */
    protected getData(): any {
        return this.state;
    }

    /**
     * Bind event listeners
     * Override this to add your event listeners
     */
    protected abstract bindEvents(): void;

    /**
     * Add event listener with cleanup tracking
     */
    protected addEventListener(
        selector: string,
        event: string,
        handler: EventListener
    ): void {
        if (!this.container) return;

        const element = this.container.querySelector(selector) as HTMLElement;
        if (!element) {
            console.warn(`Element not found: ${selector}`);
            return;
        }

        element.addEventListener(event, handler);
        this.eventListeners.push({ element, event, handler });
    }

    /**
     * Clear all event listeners
     */
    private clearEventListeners(): void {
        this.eventListeners.forEach(({ element, event, handler }) => {
            element.removeEventListener(event, handler);
        });
        this.eventListeners = [];
    }

    /**
     * Load template from URL
     */
    private async loadTemplate(url: string): Promise<string> {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to load template: ${url}`);
        }
        return response.text();
    }

    /**
     * Inject component styles
     */
    private injectStyles(styles: string): void {
        const styleId = `style-${this.options.selector.replace(/[^a-z0-9]/gi, '-')}`;

        // Don't inject if already exists
        if (document.getElementById(styleId)) {
            return;
        }

        const styleElement = document.createElement('style');
        styleElement.id = styleId;
        styleElement.textContent = styles;
        document.head.appendChild(styleElement);
    }

    /**
     * Destroy the component and clean up
     */
    destroy(): void {
        this.clearEventListeners();
        this.onDestroy();

        if (this.container) {
            this.container.innerHTML = '';
        }
    }

    // Lifecycle hooks (override in subclass)
    protected onInit(): void {}
    protected onRender(): void {}
    protected onReady(): void {}
    protected onDestroy(): void {}
}
