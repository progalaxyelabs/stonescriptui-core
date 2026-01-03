/**
 * DOM Utilities
 */
export const dom = {
    /**
     * Query selector helper
     */
    $: (selector: string, context: Document | HTMLElement = document): HTMLElement | null => {
        return context.querySelector(selector);
    },

    /**
     * Query all selector helper
     */
    $$: (selector: string, context: Document | HTMLElement = document): HTMLElement[] => {
        return Array.from(context.querySelectorAll(selector));
    },

    /**
     * Create element helper
     */
    create: (tag: string, attributes?: Record<string, string>, children?: (HTMLElement | string)[]): HTMLElement => {
        const element = document.createElement(tag);

        if (attributes) {
            Object.entries(attributes).forEach(([key, value]) => {
                element.setAttribute(key, value);
            });
        }

        if (children) {
            children.forEach(child => {
                if (typeof child === 'string') {
                    element.appendChild(document.createTextNode(child));
                } else {
                    element.appendChild(child);
                }
            });
        }

        return element;
    },
};

/**
 * Event helpers
 */
export const events = {
    /**
     * Delegate event listener
     */
    delegate: (
        parent: HTMLElement,
        selector: string,
        event: string,
        handler: (e: Event, target: HTMLElement) => void
    ): void => {
        parent.addEventListener(event, (e: Event) => {
            const target = (e.target as HTMLElement).closest(selector) as HTMLElement;
            if (target && parent.contains(target)) {
                handler(e, target);
            }
        });
    },
};

/**
 * Async helpers
 */
export const async = {
    /**
     * Debounce function
     */
    debounce: <T extends (...args: any[]) => any>(
        fn: T,
        delay: number
    ): ((...args: Parameters<T>) => void) => {
        let timeoutId: ReturnType<typeof setTimeout>;

        return function (this: any, ...args: Parameters<T>) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => fn.apply(this, args), delay);
        };
    },

    /**
     * Throttle function
     */
    throttle: <T extends (...args: any[]) => any>(
        fn: T,
        delay: number
    ): ((...args: Parameters<T>) => void) => {
        let lastCall = 0;

        return function (this: any, ...args: Parameters<T>) {
            const now = Date.now();
            if (now - lastCall >= delay) {
                lastCall = now;
                fn.apply(this, args);
            }
        };
    },
};

/**
 * HTTP helpers
 */
export const http = {
    /**
     * GET request
     */
    get: async <T = any>(url: string): Promise<T> => {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    },

    /**
     * POST request
     */
    post: async <T = any>(url: string, data: any): Promise<T> => {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    },

    /**
     * PUT request
     */
    put: async <T = any>(url: string, data: any): Promise<T> => {
        const response = await fetch(url, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    },

    /**
     * DELETE request
     */
    delete: async <T = any>(url: string): Promise<T> => {
        const response = await fetch(url, {
            method: 'DELETE',
        });
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    },
};
