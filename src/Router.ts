/**
 * Router - Client-side routing for StoneScriptUI
 * Supports hash-based (#/path) and history-based (/path) routing
 */

export type RouteMode = 'hash' | 'history';

export interface RouteParams {
    [key: string]: string;
}

export interface QueryParams {
    [key: string]: string | string[];
}

export interface ParsedRoute {
    path: string;
    params: RouteParams;
    query: QueryParams;
}

export type RouteHandler = (params: RouteParams, query: QueryParams) => void | Promise<void>;

export type RouteGuard = (route: ParsedRoute) => boolean | Promise<boolean>;

export interface RouteConfig {
    handler: RouteHandler;
    guards?: RouteGuard[];
}

export interface RouterOptions {
    mode?: RouteMode;
    routes?: Record<string, RouteConfig | RouteHandler>;
    notFound?: () => void;
    base?: string; // Base path for history mode (e.g., '/app')
}

export type RouteChangeCallback = (route: ParsedRoute) => void;

export type NavigationEventCallback = (from: ParsedRoute | null, to: ParsedRoute) => void | Promise<void>;

/**
 * Router class for client-side navigation
 */
export class Router {
    private mode: RouteMode;
    private routes: Map<string, RouteConfig> = new Map();
    private notFoundHandler?: () => void;
    private currentRoute: ParsedRoute | null = null;
    private routeChangeListeners: Set<RouteChangeCallback> = new Set();
    private beforeNavigateListeners: Set<NavigationEventCallback> = new Set();
    private afterNavigateListeners: Set<NavigationEventCallback> = new Set();
    private base: string;
    private isNavigating: boolean = false;

    constructor(options: RouterOptions = {}) {
        this.mode = options.mode || 'hash';
        this.notFoundHandler = options.notFound;
        this.base = options.base || '';

        // Normalize base path
        if (this.base && !this.base.startsWith('/')) {
            this.base = '/' + this.base;
        }
        if (this.base && this.base.endsWith('/')) {
            this.base = this.base.slice(0, -1);
        }

        // Register routes
        if (options.routes) {
            Object.entries(options.routes).forEach(([path, config]) => {
                if (typeof config === 'function') {
                    this.register(path, { handler: config });
                } else {
                    this.register(path, config);
                }
            });
        }

        // Set up listeners
        this.setupListeners();

        // Handle initial route
        this.handleRouteChange();
    }

    /**
     * Register a route
     */
    register(path: string, config: RouteConfig | RouteHandler): void {
        if (typeof config === 'function') {
            this.routes.set(path, { handler: config });
        } else {
            this.routes.set(path, config);
        }
    }

    /**
     * Navigate to a path
     */
    async navigate(path: string, params?: RouteParams): Promise<void> {
        if (this.isNavigating) {
            return; // Prevent navigation during navigation
        }

        let fullPath = path;

        // Replace params in path if provided
        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                fullPath = fullPath.replace(`:${key}`, value);
            });
        }

        if (this.mode === 'hash') {
            window.location.hash = fullPath;
        } else {
            const url = this.base + fullPath;
            window.history.pushState({}, '', url);
            await this.handleRouteChange();
        }
    }

    /**
     * Go back in history
     */
    back(): void {
        window.history.back();
    }

    /**
     * Go forward in history
     */
    forward(): void {
        window.history.forward();
    }

    /**
     * Get current route
     */
    getCurrentRoute(): ParsedRoute | null {
        return this.currentRoute;
    }

    /**
     * Subscribe to route changes
     */
    onRouteChange(callback: RouteChangeCallback): () => void {
        this.routeChangeListeners.add(callback);

        // Return unsubscribe function
        return () => {
            this.routeChangeListeners.delete(callback);
        };
    }

    /**
     * Register beforeNavigate callback
     */
    beforeNavigate(callback: NavigationEventCallback): () => void {
        this.beforeNavigateListeners.add(callback);

        return () => {
            this.beforeNavigateListeners.delete(callback);
        };
    }

    /**
     * Register afterNavigate callback
     */
    afterNavigate(callback: NavigationEventCallback): () => void {
        this.afterNavigateListeners.add(callback);

        return () => {
            this.afterNavigateListeners.delete(callback);
        };
    }

    /**
     * Set up event listeners
     */
    private setupListeners(): void {
        if (this.mode === 'hash') {
            window.addEventListener('hashchange', () => this.handleRouteChange());
        } else {
            window.addEventListener('popstate', () => this.handleRouteChange());
        }
    }

    /**
     * Handle route change
     */
    private async handleRouteChange(): Promise<void> {
        if (this.isNavigating) {
            return;
        }

        this.isNavigating = true;

        try {
            const previousRoute = this.currentRoute;
            const newRoute = this.parseCurrentRoute();

            // Call beforeNavigate listeners
            for (const listener of this.beforeNavigateListeners) {
                await listener(previousRoute, newRoute);
            }

            // Find matching route
            const matchedRoute = this.matchRoute(newRoute.path);

            if (matchedRoute) {
                const { config, params } = matchedRoute;

                // Update parsed route with matched params
                newRoute.params = { ...newRoute.params, ...params };

                // Run route guards
                if (config.guards) {
                    for (const guard of config.guards) {
                        const allowed = await guard(newRoute);
                        if (!allowed) {
                            // Guard rejected navigation
                            this.isNavigating = false;
                            return;
                        }
                    }
                }

                // Update current route
                this.currentRoute = newRoute;

                // Execute route handler
                await config.handler(newRoute.params, newRoute.query);

                // Notify route change listeners
                this.routeChangeListeners.forEach(listener => {
                    listener(newRoute);
                });

                // Call afterNavigate listeners
                for (const listener of this.afterNavigateListeners) {
                    await listener(previousRoute, newRoute);
                }
            } else {
                // No route matched, handle 404
                this.currentRoute = newRoute;

                if (this.notFoundHandler) {
                    this.notFoundHandler();
                }

                // Still notify listeners
                this.routeChangeListeners.forEach(listener => {
                    listener(newRoute);
                });

                // Call afterNavigate listeners
                for (const listener of this.afterNavigateListeners) {
                    await listener(previousRoute, newRoute);
                }
            }
        } finally {
            this.isNavigating = false;
        }
    }

    /**
     * Parse current route from URL
     */
    private parseCurrentRoute(): ParsedRoute {
        let path: string;
        let queryString: string = '';

        if (this.mode === 'hash') {
            const hash = window.location.hash.slice(1) || '/'; // Remove '#'
            const hashParts = hash.split('?');
            path = hashParts[0];
            queryString = hashParts[1] || '';
        } else {
            let pathname = window.location.pathname;

            // Remove base path if present
            if (this.base && pathname.startsWith(this.base)) {
                pathname = pathname.slice(this.base.length) || '/';
            }

            path = pathname;
            queryString = window.location.search.slice(1); // Remove '?'
        }

        const query = this.parseQueryString(queryString);

        return {
            path,
            params: {},
            query
        };
    }

    /**
     * Parse query string into object
     */
    private parseQueryString(queryString: string): QueryParams {
        const params: QueryParams = {};

        if (!queryString) {
            return params;
        }

        const pairs = queryString.split('&');

        pairs.forEach(pair => {
            const [key, value] = pair.split('=').map(decodeURIComponent);

            if (key) {
                if (params[key]) {
                    // Convert to array if multiple values
                    if (Array.isArray(params[key])) {
                        (params[key] as string[]).push(value || '');
                    } else {
                        params[key] = [params[key] as string, value || ''];
                    }
                } else {
                    params[key] = value || '';
                }
            }
        });

        return params;
    }

    /**
     * Match a path against registered routes
     */
    private matchRoute(path: string): { config: RouteConfig; params: RouteParams } | null {
        // First, try exact match
        const exactMatch = this.routes.get(path);
        if (exactMatch) {
            return { config: exactMatch, params: {} };
        }

        // Try pattern matching
        for (const [pattern, config] of this.routes.entries()) {
            const match = this.matchPattern(pattern, path);
            if (match) {
                return { config, params: match };
            }
        }

        return null;
    }

    /**
     * Match a path against a route pattern
     * Supports dynamic segments like /products/:id
     */
    private matchPattern(pattern: string, path: string): RouteParams | null {
        // Convert pattern to regex
        const paramNames: string[] = [];
        const regexPattern = pattern
            .split('/')
            .map(segment => {
                if (segment.startsWith(':')) {
                    const paramName = segment.slice(1);
                    paramNames.push(paramName);
                    return '([^/]+)';
                }
                return segment;
            })
            .join('/');

        const regex = new RegExp(`^${regexPattern}$`);
        const match = path.match(regex);

        if (!match) {
            return null;
        }

        // Extract params
        const params: RouteParams = {};
        paramNames.forEach((name, index) => {
            params[name] = match[index + 1];
        });

        return params;
    }

    /**
     * Destroy the router and clean up listeners
     */
    destroy(): void {
        if (this.mode === 'hash') {
            window.removeEventListener('hashchange', () => this.handleRouteChange());
        } else {
            window.removeEventListener('popstate', () => this.handleRouteChange());
        }

        this.routes.clear();
        this.routeChangeListeners.clear();
        this.beforeNavigateListeners.clear();
        this.afterNavigateListeners.clear();
    }
}
