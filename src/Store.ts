/**
 * Listener function for store changes
 */
export type Listener<T> = (value: T) => void;

/**
 * Unsubscribe function
 */
export type Unsubscribe = () => void;

/**
 * Updater function for updating values
 */
export type Updater<T> = (prev: T) => T;

/**
 * Simple reactive store with type-safe keys and values
 *
 * @example
 * ```typescript
 * interface AppState {
 *   user: User | null;
 *   products: Product[];
 *   loading: boolean;
 * }
 *
 * const store = new Store<AppState>({
 *   user: null,
 *   products: [],
 *   loading: false
 * });
 *
 * // Get value
 * const user = store.get('user');
 *
 * // Set value (notifies subscribers)
 * store.set('loading', true);
 *
 * // Update with function
 * store.update('products', products => [...products, newProduct]);
 *
 * // Subscribe to changes
 * const unsubscribe = store.subscribe('user', (newUser) => {
 *   console.log('User changed:', newUser);
 * });
 *
 * // Cleanup
 * unsubscribe();
 * ```
 */
export class Store<T extends object> {
    private state: T;
    private listeners: Map<keyof T, Set<Listener<any>>> = new Map();
    private batchDepth: number = 0;
    private pendingNotifications: Set<keyof T> = new Set();

    constructor(initialState: T) {
        this.state = { ...initialState };
    }

    /**
     * Get a value from the store
     */
    get<K extends keyof T>(key: K): T[K] {
        return this.state[key];
    }

    /**
     * Set a value in the store and notify subscribers
     */
    set<K extends keyof T>(key: K, value: T[K]): void {
        // Only update and notify if the value actually changed
        if (this.state[key] !== value) {
            this.state[key] = value;
            this.notify(key);
        }
    }

    /**
     * Update a value using an updater function
     */
    update<K extends keyof T>(key: K, updater: Updater<T[K]>): void {
        const currentValue = this.state[key];
        const newValue = updater(currentValue);
        this.set(key, newValue);
    }

    /**
     * Subscribe to changes on a specific key
     * Returns an unsubscribe function
     */
    subscribe<K extends keyof T>(key: K, listener: Listener<T[K]>): Unsubscribe {
        if (!this.listeners.has(key)) {
            this.listeners.set(key, new Set());
        }

        const keyListeners = this.listeners.get(key)!;
        keyListeners.add(listener);

        // Return unsubscribe function
        return () => {
            keyListeners.delete(listener);
            if (keyListeners.size === 0) {
                this.listeners.delete(key);
            }
        };
    }

    /**
     * Get the full state (readonly)
     */
    getState(): Readonly<T> {
        return { ...this.state };
    }

    /**
     * Batch multiple updates together
     * Notifications will only be sent once after the batch completes
     *
     * @example
     * ```typescript
     * store.batch(() => {
     *   store.set('loading', true);
     *   store.set('error', null);
     *   store.set('data', []);
     * });
     * // Only one notification per key is sent
     * ```
     */
    batch(callback: () => void): void {
        this.batchDepth++;
        try {
            callback();
        } finally {
            this.batchDepth--;
            if (this.batchDepth === 0) {
                this.flushNotifications();
            }
        }
    }

    /**
     * Reset the store to a new state
     * Notifies all subscribers of their respective keys
     */
    reset(newState: T): void {
        const changedKeys: Set<keyof T> = new Set();

        // Find all changed keys
        for (const key in newState) {
            if (this.state[key] !== newState[key]) {
                changedKeys.add(key);
            }
        }

        // Update state
        this.state = { ...newState };

        // Notify all changed keys
        this.batch(() => {
            changedKeys.forEach(key => this.notify(key));
        });
    }

    /**
     * Clear all listeners
     */
    clearListeners(): void {
        this.listeners.clear();
    }

    /**
     * Notify listeners for a specific key
     */
    private notify<K extends keyof T>(key: K): void {
        if (this.batchDepth > 0) {
            this.pendingNotifications.add(key);
            return;
        }

        const keyListeners = this.listeners.get(key);
        if (keyListeners) {
            const value = this.state[key];
            keyListeners.forEach(listener => {
                try {
                    listener(value);
                } catch (error) {
                    console.error(`Error in store listener for key "${String(key)}":`, error);
                }
            });
        }
    }

    /**
     * Flush pending notifications after batch updates
     */
    private flushNotifications(): void {
        if (this.pendingNotifications.size > 0) {
            const notifications = Array.from(this.pendingNotifications);
            this.pendingNotifications.clear();
            notifications.forEach(key => this.notify(key));
        }
    }
}
