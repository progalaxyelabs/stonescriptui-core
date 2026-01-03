# Environment Variables - Quick Reference

## 🚀 Quick Start

```bash
# 1. Copy example file
cp .env.example .env

# 2. Edit .env
VITE_API_URL=http://localhost:3001/api

# 3. Use in code
import { env } from './config/env';
console.log(env.apiUrl);
```

## ⚠️ Critical Rules

1. **MUST use `VITE_` prefix** - Only `VITE_*` vars are exposed to app
2. **NO SECRETS in VITE_*** - All client code is public!
3. **Restart dev server** - After changing `.env` files

## 📁 File Priority (Highest to Lowest)

```
.env.local           # Local overrides (git ignored)
.env.[mode]          # Mode-specific (.env.production)
.env                 # Default values
.env.example         # Template only
```

## 💻 Usage Patterns

### Access Variables

```typescript
// Direct access
import.meta.env.VITE_API_URL

// Typed config (recommended)
import { env } from './config/env';
env.apiUrl  // Type-safe!
```

### Environment Checks

```typescript
import { isDevelopment, isProduction } from './config/env';

if (isDevelopment) {
    console.log('Debug mode');
}
```

### Built-in Variables

```typescript
import.meta.env.MODE     // 'development' | 'production'
import.meta.env.DEV      // true in dev
import.meta.env.PROD     // true in production
```

## 🏗️ Build Commands

```bash
npm run dev              # Development (.env.development)
npm run build            # Production (.env.production)
npm run build:staging    # Staging (.env.staging)
```

## 🔒 Security Checklist

- [ ] Use `VITE_` prefix for client vars
- [ ] Keep `.env.production` out of git
- [ ] Never put secrets in `VITE_*` vars
- [ ] Add `.env*` to `.gitignore` (except `.env.example`)
- [ ] Validate required vars on startup

## 📝 Example .env

```env
# API
VITE_API_URL=http://localhost:3001/api
VITE_API_TIMEOUT=5000

# Features
VITE_ENABLE_DEBUG=true
VITE_ENABLE_ANALYTICS=false

# App
VITE_APP_NAME=My App
VITE_APP_VERSION=1.0.0
```

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| Variable undefined | Check `VITE_` prefix, restart server |
| Changes not showing | Restart dev server |
| TypeScript error | Add types to `vite-env.d.ts` |

## 📚 Full Documentation

See [ENVIRONMENT-VARIABLES.md](./docs/ENVIRONMENT-VARIABLES.md) for complete guide.
