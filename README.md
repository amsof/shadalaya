# shadalaya

UI packages for new American Software Solutions frontends. The theme and components are a stock [shadcn/ui](https://ui.shadcn.com/) base-nova install with `baseColor: "neutral"` and `cssVariables: true`.

This is not a compatibility layer for `@therms/atalaya`. Existing apps stay on Atalaya. New apps adopt these packages on purpose. Later look-and-feel changes are manual edits to a copied registry file, not a second component.

## Packages

| Package | What it is |
| --- | --- |
| `@shadalaya/theme` | CSS variables and a Tailwind v4 theme. No JavaScript. |
| `@shadalaya/core` | Framework-agnostic helpers. No React. |
| `@shadalaya/rich-text` | The saved rich text format: spec, validation, plain text, JSON Schema. No React. Not published yet. |
| `@shadalaya/react` | React components. Named exports, ESM, `"sideEffects": false`. |
| `@shadalaya/react-editor` | Rich text editors and a viewer that save `@shadalaya/rich-text`. Not published yet. |

A later `@shadalaya/web-components` package should depend on `theme` and `core`, not on `react`.

## Layout

```
packages/core
packages/theme
packages/rich-text
packages/react
packages/react-editor
apps/playground
apps/editor-webview    # the editor as one file, for mobile apps
```

npm workspaces. TypeScript compiles each JS package with `tsc` (one file per module, no bundler). Theme ships CSS as-is.

## Scripts

```sh
npm install
npm run build
npm run dev          # playground, after a build
npm run typecheck
npm test             # needs Google Chrome for the editor's browser tests
npm run changeset    # record a version bump
npm run release      # build, then publish public packages
```

Consumers need Tailwind v4 in their app:

```sh
npm install @shadalaya/react @shadalaya/theme tailwindcss
```

```css
/* your app's CSS entry, for example src/index.css */
@import "tailwindcss";
@import "@shadalaya/theme/tailwind.css";
@import "@shadalaya/theme/tokens.css";

/* Tailwind skips node_modules, so point it at the components.
   The path is relative to this CSS file. */
@source "../node_modules/@shadalaya/react/dist";
```

```tsx
import "./index.css"
import { Button } from "@shadalaya/react"
```

Without the `@source` line, the components render unstyled.

Dark mode is the `dark` class or `data-theme="dark"` on an ancestor.

`@shadalaya/theme/atalaya.css` is an optional import after `tokens.css`. It overrides shadcn semantic colors with the Atalaya palette. It is not the default theme, and it does not restore Atalaya class names.

## Publishing

The `@shadalaya` org must exist on npm and the publisher must be a member. Packages set `publishConfig.access` to `public`. There is no CJS build, no patch-package, and no custom release script beyond Changesets.

Versions stay independent per package. From `1.0.0` they follow semver: `major` for a breaking change, `minor` for new behavior, and `patch` for fixes. `@shadalaya/react` depends on `@shadalaya/core` with a caret range on core's major, so a core major also needs a react release that widens that range.

`main` is the only release branch (`baseBranch` in `.changeset/config.json`). Pull requests and other branches run verify only. A person bumps versions locally with `npm run version-packages`, commits that, and merges to `main`. GitHub Actions (`.github/workflows/release.yml`) then runs verify, and the **Publish to npm** job runs `npm run release` automatically once verify passes. Pushing a version bump to `main` therefore publishes it. That job runs only for a push to `main`. The workflow does not push version commits or git tags.

There is no npm token. Each package has an npm trusted publisher for the repository `amsof/shadalaya` and the workflow file `release.yml`, so renaming either one stops publishing. To set the publishers, run `scripts/trust-github-publisher.sh` in a terminal and approve it with npm two-factor.

npm can only trust a package that exists, and the publish job stops for every package when one is not trusted. So keep a new package `"private": true` until its first release. Then, from the branch that makes it public and before merging it:

```sh
npm ci && npm run build
npm publish -w @shadalaya/new-package   # by hand, with two-factor
scripts/trust-github-publisher.sh
```

Merging then publishes nothing twice, because Changesets skips versions that are already on npm.
