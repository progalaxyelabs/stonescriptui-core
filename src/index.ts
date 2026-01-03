// Core exports
export { Component } from './Component';
export type { ComponentOptions, ComponentState } from './Component';
export { createComponent } from './createComponent';
export type { ModuleComponentOptions } from './createComponent';

// Router exports
export { Router } from './Router';
export type {
    RouteMode,
    RouteParams,
    QueryParams,
    ParsedRoute,
    RouteHandler,
    RouteGuard,
    RouteConfig,
    RouterOptions,
    RouteChangeCallback,
    NavigationEventCallback
} from './Router';

// Store exports
export { Store } from './Store';
export type { Listener, Unsubscribe, Updater } from './Store';

// Utilities
export { dom, events, async as asyncUtils, http } from './utils/helpers';

// Re-export Handlebars for convenience
export { default as Handlebars } from 'handlebars';
