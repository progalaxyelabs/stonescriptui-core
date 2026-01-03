# Environment Variables in StoneScriptUI

## Overview

StoneScriptUI uses Vite's built-in environment variable support. Variables are loaded from `.env` files and made available via `import.meta.env`.

## Quick Start

### 1. Create .env file

```bash
cp .env.example .env
```

### 2. Add your variables

```env
# .env
VITE_API_URL=http://localhost:3001/api
VITE_APP_NAME=My App
VITE_ENABLE_DEBUG=true
```

### 3. Use in your code

```typescript
import { env } from './config/env';

console.log(env.apiUrl);  // http://localhost:3001/api
console.log(env.appName); // My App
```

## Important Rules

### ⚠️ VITE_ Prefix Required

**Only variables prefixed with `VITE_` are exposed to your application.**

```env
# ✅ Exposed to app
VITE_API_URL=http://api.example.com

# ❌ NOT exposed (server-only)
DATABASE_URL=postgresql://...
SECRET_KEY=abc123
```

This is a **security feature** - prevents accidentally exposing secrets to the client.

## Environment Files

Vite loads environment variables in this priority order:

1. `.env.local` - Local overrides (git ignored, highest priority)
2. `.env.[mode]` - Mode-specific (`.env.production`, `.env.development`)
3. `.env` - Default values
4. `.env.example` - Template (committed to git)

### Example Setup

```bash
project/
├── .env.example        # Template (commit this)
├── .env                # Development defaults (commit this)
├── .env.local          # Local overrides (git ignored)
├── .env.production     # Production values (git ignored)
└── .env.development    # Development overrides (optional)
```

## Accessing Variables

### Method 1: Direct Access

```typescript
const apiUrl = import.meta.env.VITE_API_URL;
const isDebug = import.meta.env.VITE_ENABLE_DEBUG === 'true';
```

### Method 2: Typed Config (Recommended)

Use the provided `env` config:

```typescript
import { env, isDevelopment, isProduction } from './config/env';

// Type-safe access
console.log(env.apiUrl);        // string
console.log(env.enableDebug);   // boolean
console.log(env.apiTimeout);    // number

// Environment checks
if (isDevelopment) {
    console.log('Development mode');
}

if (isProduction) {
    // Production-only code
}
```

## Built-in Variables

Vite provides these automatically:

```typescript
import.meta.env.MODE        // 'development' | 'production'
import.meta.env.DEV         // true in dev
import.meta.env.PROD        // true in production
import.meta.env.BASE_URL    // public base path
import.meta.env.SSR         // true if server-side rendering
```

## Type Safety

### Add TypeScript Types

Define types in `src/vite-env.d.ts`:

```typescript
interface ImportMetaEnv {
    readonly VITE_API_URL: string;
    readonly VITE_ENABLE_DEBUG: string;
    // Add your variables here
}
```

Now you get autocomplete and type checking!

## Common Patterns

### API Configuration

```typescript
// src/config/env.ts
export const env = {
    apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
    apiTimeout: parseInt(import.meta.env.VITE_API_TIMEOUT || '5000'),
};

// src/services/api.ts
import { env } from '../config/env';

export async function fetchUsers() {
    const response = await fetch(`${env.apiUrl}/users`);
    return response.json();
}
```

### Feature Flags

```typescript
// src/config/env.ts
export const features = {
    analytics: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
    newUI: import.meta.env.VITE_ENABLE_NEW_UI === 'true',
};

// src/main.ts
import { features } from './config/env';

if (features.analytics) {
    initAnalytics();
}
```

### Debug Mode

```typescript
// src/config/env.ts
export const isDevelopment = import.meta.env.DEV;
export const enableDebug = import.meta.env.VITE_ENABLE_DEBUG === 'true';

// src/utils/logger.ts
import { isDevelopment, enableDebug } from '../config/env';

export function log(...args: any[]) {
    if (isDevelopment && enableDebug) {
        console.log('[DEBUG]', ...args);
    }
}
```

### Environment-Specific Builds

```bash
# Development
npm run dev                    # Uses .env.development

# Production
npm run build                  # Uses .env.production
npm run build -- --mode staging  # Uses .env.staging
```

## Security Best Practices

### ✅ DO

- Use `VITE_` prefix for client-side variables
- Store `.env.production` securely (not in git)
- Use `.env.example` as template
- Validate required variables at startup
- Use different values per environment

### ❌ DON'T

- Commit `.env.local` or `.env.production`
- Store secrets in `VITE_*` variables (they're public!)
- Hardcode API URLs in code
- Share `.env` files with credentials

### Example: Validation

```typescript
// src/config/env.ts
export function validateEnv(): void {
    const required = ['VITE_API_URL', 'VITE_APP_NAME'];

    const missing = required.filter(
        key => !import.meta.env[key]
    );

    if (missing.length > 0) {
        throw new Error(
            `Missing required env variables: ${missing.join(', ')}`
        );
    }
}

// src/main.ts
import { validateEnv } from './config/env';

validateEnv(); // Throws if vars missing
```

## Production Deployment

### Option 1: Build-Time Variables

Set variables when building:

```bash
# Linux/Mac
VITE_API_URL=https://api.production.com npm run build

# Windows
set VITE_API_URL=https://api.production.com && npm run build
```

### Option 2: .env.production File

```env
# .env.production
VITE_API_URL=https://api.production.com
VITE_ENABLE_DEBUG=false
VITE_ENABLE_ANALYTICS=true
```

Then:

```bash
npm run build  # Automatically uses .env.production
```

### Option 3: CI/CD Secrets

In GitHub Actions:

```yaml
- name: Build
  env:
    VITE_API_URL: ${{ secrets.API_URL }}
    VITE_GOOGLE_ANALYTICS_ID: ${{ secrets.GA_ID }}
  run: npm run build
```

## Troubleshooting

### Variable is undefined

**Problem:** `import.meta.env.VITE_MY_VAR` is undefined

**Solutions:**
1. Check the variable has `VITE_` prefix
2. Restart dev server (`npm run dev`)
3. Check `.env` file is in project root
4. Verify no typos in variable name

### Changes not reflecting

**Problem:** Updated `.env` but changes not showing

**Solution:**
- Restart Vite dev server
- Vite only reads `.env` files on startup

### Variable shows in code

**Problem:** Worried about secrets being exposed

**Answer:**
- Only `VITE_*` variables are in the bundle
- Other variables are NOT exposed to client
- All client code is public - never put secrets in `VITE_*` vars

## Example: Complete Setup

```env
# .env.example (commit this)
VITE_API_URL=http://localhost:3001/api
VITE_API_TIMEOUT=5000
VITE_ENABLE_DEBUG=true
VITE_APP_NAME=My App
```

```typescript
// src/config/env.ts
interface EnvConfig {
    apiUrl: string;
    apiTimeout: number;
    enableDebug: boolean;
    appName: string;
}

export const env: EnvConfig = {
    apiUrl: import.meta.env.VITE_API_URL,
    apiTimeout: parseInt(import.meta.env.VITE_API_TIMEOUT),
    enableDebug: import.meta.env.VITE_ENABLE_DEBUG === 'true',
    appName: import.meta.env.VITE_APP_NAME,
};

export const isDevelopment = import.meta.env.DEV;
export const isProduction = import.meta.env.PROD;
```

```typescript
// src/main.ts
import { env, validateEnv, isDevelopment } from './config/env';

validateEnv();

if (isDevelopment) {
    console.log('Environment:', env);
}

// Use env.apiUrl, env.appName, etc.
```

## Resources

- [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)
- [Example Project](../examples/starter/)
- [env.ts Template](../examples/starter/src/config/env.ts)
