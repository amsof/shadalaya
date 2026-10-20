# Architecture

Public packages are `@shadalaya/theme`, `@shadalaya/core`, and `@shadalaya/react`. `@shadalaya/playground` is a private Vite app. It is not published.

## Packages

| Path | Owns | Does not own |
| --- | --- | --- |
| `packages/theme` | `tokens.css`, `tailwind.css` | JavaScript, components |
| `packages/core` | Framework-agnostic helpers | React, DOM frameworks, CSS |
| `packages/react` | React components, `cn` | Token values, an Atalaya compatibility shim |
| `apps/playground` | A local visual check of theme plus components | Anything published |

## Imports

```text
apps/playground  →  @shadalaya/react
                 →  @shadalaya/theme   (CSS only)

@shadalaya/react →  @shadalaya/core
@shadalaya/core  →  (nothing)
@shadalaya/theme →  (nothing)
```

`react` does not depend on `theme`. An app imports `@shadalaya/theme/tokens.css` and `@shadalaya/theme/tailwind.css` itself. A later web-components package may depend on `theme` and `core`. It must not depend on `react`.
