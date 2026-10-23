# @shadalaya/core

Framework-agnostic helpers for Shadalaya. No React, no DOM framework, and no CSS.

`@shadalaya/react` re-exports the public helpers. Other packages, including a later web-components package, can depend on `core` without depending on React.

## Install

```sh
npm install @shadalaya/core
```

ESM only. The package compiles with `tsc`. There is no CJS build and no bundler.

## Exports

Named exports from the package root:

```ts
import { isThemeMode, themeModes, type ThemeMode } from "@shadalaya/core"
```

| Export | What it is |
| --- | --- |
| `themeModes` | `["light", "dark"]` |
| `ThemeMode` | `"light" \| "dark"` |
| `isThemeMode` | Type guard for a string that is a `ThemeMode` |

There are no subpath exports.
