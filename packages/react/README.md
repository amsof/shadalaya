# @shadalaya/react

React components for Shadalaya. Current [shadcn/ui](https://ui.shadcn.com/) base-nova registry source, copied into this package. Later look-and-feel changes are edits to those files, not a second component.

This package depends on `@shadalaya/core`. It does not depend on `@shadalaya/theme` and does not ship theme CSS. Import the theme once in the app.

## Install

```sh
npm install @shadalaya/react @shadalaya/theme tailwindcss
```

Peer dependencies: `react` and `react-dom` at version 18 or newer.

On React 18, npm and pnpm warn that `@shadcn/react` wants React 19. The install is fine: `MessageScroller` and `Questionnaire` are tested on 18. One difference there: the hidden `MessageScrollerButton` stays visible to screen readers, because React 18 drops `inert`.

ESM only. `"sideEffects": false`. Compiled with `tsc`, one file per module. There is no CJS build and no bundler.

## Use

The app needs Tailwind v4, set up with its [Vite](https://tailwindcss.com/docs/installation/using-vite) or PostCSS plugin.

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

Without the `@source` line, the components render unstyled. In a monorepo with hoisted packages, the path may need more `../`.

Modules that need the client are marked `"use client"`, so a Next.js server component can import them. Props that are functions, such as event handlers, still need a client component of your own.

Import named exports from the package root, or from an explicit subpath such as `@shadalaya/react/button`, `@shadalaya/react/hooks/use-mobile`, or `@shadalaya/react/utils/cn`. There is no `"./*"` wildcard. Internal modules are not exported.

To keep a tall dialog's title, close X and buttons in view while the rest scrolls, put the rest in `DialogBody` (or `AlertDialogBody`), between the header and the footer. The body must be a direct child of `DialogContent`, or of a `form` that is. That form's own layout classes stop applying, so set a different gap on `DialogContent`.

`Button` is the registry button. Sonner's toaster is exported as `Sonner` because `toast` already exports `Toaster`. `cn` is the local `clsx` + `tailwind-merge` helper, also re-exported from the root. Theme helpers (`isThemeMode`, `themeModes`, `ThemeMode`) are re-exported from `@shadalaya/core`.

Primitives come from `@base-ui/react`, not Radix. Icons are `lucide-react`.
