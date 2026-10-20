# shadalaya

UI packages for new American Software Solutions frontends. The look follows [Atalaya](https://www.npmjs.com/package/@therms/atalaya). The components follow [shadcn/ui](https://ui.shadcn.com/) composition instead of a single bundled library.

This is not a compatibility layer for `@therms/atalaya`. Existing apps stay on Atalaya. New apps adopt these packages on purpose.

## Packages

| Package | What it is |
| --- | --- |
| `@shadalaya/theme` | CSS variables and a Tailwind v4 theme. No JavaScript. |
| `@shadalaya/core` | Framework-agnostic helpers. No React. |
| `@shadalaya/react` | React components. Named exports, ESM, `"sideEffects": false`. |

A later `@shadalaya/web-components` package should depend on `theme` and `core`, not on `react`.

## Layout

```
packages/core
packages/theme
packages/react
apps/playground
```

npm workspaces. TypeScript compiles each JS package with `tsc` (one file per module, no bundler). Theme ships CSS as-is.

## Scripts

```sh
npm install
npm run build
npm run dev          # playground, after a build
npm run typecheck
npm test
npm run changeset    # record a version bump
npm run release      # build, then publish public packages
```

Consumers import named exports and pull in theme CSS once:

```tsx
import "@shadalaya/theme/tailwind.css"
import "@shadalaya/theme/tokens.css"
import { Button } from "@shadalaya/react"
```

Dark mode is the `dark` class or `data-theme="dark"` on an ancestor.

## Publishing

The `@shadalaya` org must exist on npm and the publisher must be a member. Packages set `publishConfig.access` to `public`. There is no CJS build, no patch-package, and no custom release script beyond Changesets.
