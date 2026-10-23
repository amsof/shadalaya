# @shadalaya/react

React components for Shadalaya. Current [shadcn/ui](https://ui.shadcn.com/) base-nova registry source, copied into this package. Later look-and-feel changes are edits to those files, not a second component.

This package depends on `@shadalaya/core`. It does not depend on `@shadalaya/theme` and does not ship theme CSS. Import the theme once in the app.

## Install

```sh
npm install @shadalaya/react @shadalaya/theme
```

Peer dependencies: `react` and `react-dom` at version 18 or newer.

ESM only. `"sideEffects": false`. Compiled with `tsc`, one file per module. There is no CJS build and no bundler.

## Use

```tsx
import "@shadalaya/theme/tailwind.css"
import "@shadalaya/theme/tokens.css"
import { Button } from "@shadalaya/react"
```

Import named exports from the package root, or from an explicit subpath such as `@shadalaya/react/button`, `@shadalaya/react/hooks/use-mobile`, or `@shadalaya/react/utils/cn`. There is no `"./*"` wildcard. Internal modules are not exported.

`Button` is the registry button. Sonner's toaster is exported as `Sonner` because `toast` already exports `Toaster`. `cn` is the local `clsx` + `tailwind-merge` helper, also re-exported from the root. Theme helpers (`isThemeMode`, `themeModes`, `ThemeMode`) are re-exported from `@shadalaya/core`.

Primitives come from `@base-ui/react`, not Radix. Icons are `lucide-react`.
