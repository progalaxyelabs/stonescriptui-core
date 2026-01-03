# Publishing StoneScriptUI to npm

## Prerequisites

1. **npm account** - Create one at [npmjs.com](https://www.npmjs.com)
2. **npm login** - Run `npm login` in terminal
3. **Scope setup** - Request `@progalaxyelabs` scope ownership or create your own org

## Package Structure

```
@progalaxyelabs/stonescriptui-core
├── dist/
│   ├── index.js          # Compiled JS
│   └── index.d.ts        # TypeScript declarations
├── package.json
└── README.md
```

## Build & Publish Steps

### 1. Build the Package

```bash
cd stonescriptui-core
npm install
npm run build
```

This will:
- Compile TypeScript to JS
- Generate `.d.ts` type definitions
- Output to `dist/` folder

### 2. Test Locally (Before Publishing)

Link the package locally to test:

```bash
# In packages/core/
npm link

# In your test project
npm link @progalaxyelabs/stonescriptui-core
```

Or test with the scaffold:

```bash
cd ../stonescriptui-scaffold
npm install
npm run dev
```

### 3. Version Bump

```bash
cd stonescriptui-core

# Patch version (0.1.0 -> 0.1.1)
npm version patch

# Minor version (0.1.0 -> 0.2.0)
npm version minor

# Major version (0.1.0 -> 1.0.0)
npm version major
```

### 4. Publish to npm

```bash
cd stonescriptui-core

# First time publish (or if package is private)
npm publish --access public

# Subsequent publishes
npm publish
```

### 5. Verify Publication

```bash
# View package on npm
npm view @progalaxyelabs/stonescriptui-core

# Install in a test project
npm install @progalaxyelabs/stonescriptui-core
```

## Publishing Checklist

- [ ] All tests pass
- [ ] Build succeeds (`npm run build`)
- [ ] README is up to date
- [ ] Version bumped appropriately
- [ ] CHANGELOG updated (if you maintain one)
- [ ] Examples work with new version
- [ ] No sensitive files in `dist/` folder
- [ ] `.npmignore` is correct
- [ ] `package.json` metadata is correct (author, license, repo)

## Package Metadata

Make sure `package.json` has:

```json
{
  "name": "@progalaxyelabs/stonescriptui-core",
  "version": "0.1.0",
  "description": "Lightweight TypeScript UI framework...",
  "author": "Progalaxy E-Labs",
  "license": "MIT",
  "repository": {
    "type": "git",
    "url": "https://github.com/progalaxyelabs/stonescriptui"
  },
  "keywords": [
    "typescript",
    "handlebars",
    "ui",
    "framework",
    "components"
  ]
}
```

## Automated Publishing (GitHub Actions)

Create `.github/workflows/publish.yml`:

```yaml
name: Publish to npm

on:
  release:
    types: [created]

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          registry-url: 'https://registry.npmjs.org'

      - name: Install dependencies
        run: npm install

      - name: Build
        run: npm run build

      - name: Publish
        run: npm publish --access public
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

## Troubleshooting

### "Package name already taken"

Change the package name or request the name if it's unused.

### "You must verify your email"

Visit npm website and verify your email address.

### "403 Forbidden"

You don't have permission for that scope. Either:
- Create your own org: `npm org create your-org-name`
- Use your username: `@yourusername/stonescriptui`

### Files missing in published package

Check `.npmignore` - it might be excluding too much.

### TypeScript types not working

Make sure:
- `types` field in `package.json` points to `.d.ts` file
- `dist/*.d.ts` files are included in published package
- `vite-plugin-dts` is generating types correctly

## Beta/Alpha Releases

For pre-releases:

```bash
# Version as beta
npm version 0.2.0-beta.1

# Publish with beta tag
npm publish --tag beta

# Users install with
npm install @progalaxyelabs/stonescriptui-core@beta
```

## Unpublishing (Use Carefully)

```bash
# Unpublish specific version (within 72 hours)
npm unpublish @progalaxyelabs/stonescriptui-core@0.1.0

# Deprecate instead (better option)
npm deprecate @progalaxyelabs/stonescriptui-core@0.1.0 "This version has issues, use 0.1.1+"
```

## Post-Publishing

1. **Announce** - Tweet, blog post, Reddit, etc.
2. **Documentation** - Ensure website/docs are updated
3. **Examples** - Update examples to use published version
4. **Monitor** - Watch GitHub issues for bug reports

## Support

- npm docs: https://docs.npmjs.com/
- Publishing packages: https://docs.npmjs.com/packages-and-modules/contributing-packages-to-the-registry
