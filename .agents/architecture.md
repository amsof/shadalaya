# Architecture

Public packages are `@shadalaya/theme`, `@shadalaya/core`, and `@shadalaya/react`. `@shadalaya/playground` is a private Vite app. It is not published.

## Packages

| Path | Owns | Does not own |
| --- | --- | --- |
| `packages/theme` | `tokens.css`, `tailwind.css`, sidebar aliases, `data-*` variants | JavaScript, components, the registry OKLCH palette |
| `packages/core` | Framework-agnostic helpers | React, DOM frameworks, CSS |
| `packages/react` | React components, local `cn`, generated primitives | Token values, an Atalaya compatibility shim |
| `apps/playground` | A local visual check of theme plus components | Anything published |

## Imports

```text
apps/playground  →  @shadalaya/react
                 →  @shadalaya/theme   (CSS only)

@shadalaya/react →  @shadalaya/core
                 →  @base-ui/react
                 →  @shadcn/react, cmdk, date-fns, embla-carousel-react,
                    input-otp, lucide-react, next-themes, react-day-picker,
                    react-resizable-panels, recharts, sonner

@shadalaya/core  →  (nothing)
@shadalaya/theme →  tw-animate-css
```

`react` does not depend on `theme`. An app imports `@shadalaya/theme/tokens.css` and `@shadalaya/theme/tailwind.css` itself. A later web-components package may depend on `theme` and `core`. It must not depend on `react`.

`@base-ui/react` is the base-nova primitive package. `react` does not depend on `radix-ui`. `cn` stays the local `clsx` + `tailwind-merge` helper. It is not the `cn` npm package. The extra `react` dependencies above are runtime needs of the generated registry components, not a second primitive set.

## shadcn

The shadcn CLI generates into these packages. It is not a second workspace. `packages/react/components.json` and `apps/playground/components.json` use style `base-nova`, `rsc` false, an empty `tailwind.config`, `baseColor` `neutral`, and `iconLibrary` `lucide`. Both point `tailwind.css` at `packages/theme/tokens.css`. There is no `globals.css` in `react`, and theme CSS does not include `shadcn/tailwind.css`.

`@shadalaya/react` holds the current `base-nova` `registry:ui` components that have source, under `src/components/`. `form` has no registry source and is not a module. `src/hooks/` holds hooks. `src/utils/cn.ts` holds `cn`. `src/index.ts` re-exports the public modules. Sonner's toaster is exported as `Sonner` because `toast.tsx` already exports `Toaster`. Icons go through `src/components/icon.tsx` (`lucide-react`), not the docs IconPlaceholder. `icon.tsx` and `ui-button.tsx` are not in `package.json` `exports`.

Public consumption is the barrel or an explicit subpath such as `@shadalaya/react/button`. There is no `"./*"` wildcard. Public `Button` in `src/components/button.tsx` is the Atalaya button. Generated components that need the registry button API import `./ui-button.js`. That file is not the public `Button`. D007 still holds: do not overwrite the Atalaya Button.

`tailwind.css` imports `tw-animate-css` and defines the `data-*` custom variants the components use. Sidebar color aliases in theme map onto existing Atalaya tokens. Token values were not replaced with the registry OKLCH palette.

Playground `aliases.ui` and `aliases.utils` are `@shadalaya/react`. Playground theme CSS imports in `apps/playground/src/index.css` stay the theme package entry points. Rejected layouts are D007.
