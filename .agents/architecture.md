# Architecture

Public packages are `@shadalaya/theme`, `@shadalaya/core`, and `@shadalaya/react`. `@shadalaya/playground` is a private Vite app. It is not published.

## Packages

| Path | Owns | Does not own |
| --- | --- | --- |
| `packages/theme` | `tokens.css`, `tailwind.css`, sidebar aliases, `data-*` variants | JavaScript, components, the registry OKLCH palette |
| `packages/core` | Framework-agnostic helpers | React, DOM frameworks, CSS |
| `packages/react` | React components, local `cn`, generated primitives | Token values, an Atalaya compatibility shim |
| `apps/playground` | Tidewater port-operations demo: shell, views, lib data and navigation, routes, public images | Published packages, primitives, the theme palette |

## Imports

```text
apps/playground  →  @shadalaya/react
                 →  @shadalaya/theme   (CSS only)
                 →  date-fns, lucide-react, react-router-dom, recharts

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

`@shadalaya/react` holds the current `base-nova` `registry:ui` components that have source. `form` has no registry source and is not a module. Sonner's toaster is exported as `Sonner` because `toast.tsx` already exports `Toaster`. Icons go through `src/components/icon.tsx` (`lucide-react`), not the docs IconPlaceholder.

Public `Button` in `src/components/button.tsx` is the Atalaya button. Generated components that need the registry button API import `./ui-button.js`. The barrel also exports that component as `UiButton` and its variants as `uiButtonVariants`. There is no `./ui-button` subpath. `UiButton` does not replace `Button`. D007 still holds: do not overwrite the Atalaya Button, and the playground does not own primitives.

### `react` source

| Path | Role |
| --- | --- |
| `packages/react/src/index.ts` | Named barrel |
| `packages/react/src/components/` | Component modules, including public Atalaya `button.tsx` |
| `packages/react/src/hooks/use-mobile.ts` | Hook module |
| `packages/react/src/utils/cn.ts` | Local `cn` |
| `packages/react/src/components/ui-button.tsx` | Registry button. Barrel exports `UiButton` and `uiButtonVariants`. Not the public `Button` |
| `packages/react/src/components/icon.tsx` | Internal icon wrapper. Not a public export |

Public `exports` are `"."` plus one explicit subpath per public module: `./button` → `./dist/components/button.js`, `./hooks/use-mobile`, `./utils/cn`. There is no `"./*"` wildcard.

CLI `paths` in `packages/react/tsconfig.json`: `#components/*` → `./src/components/*`, `#lib/*` → `./src/utils/*`, `#hooks/*` → `./src/hooks/*`. D008 holds this layout.

`tailwind.css` imports `tw-animate-css` and defines the `data-*` custom variants the components use. Sidebar color aliases in theme map onto existing Atalaya tokens. Token values were not replaced with the registry OKLCH palette.

The playground is a Vite app with `react-router-dom`. It does not use Next.js. Views import UI from `@shadalaya/react`, not local copies. Registry button usage imports `UiButton` (aliased as `Button` in views). Playground `aliases.ui` and `aliases.utils` are `@shadalaya/react`. Theme CSS imports in `apps/playground/src/index.css` stay the theme package entry points. That file also has `@source "../../../packages/react/src"` so Tailwind v4 generates utilities used only inside `@shadalaya/react`. Without it, the playground only styles classes written in the app. Chart and signal colors in that file alias theme tokens. The theme palette was not replaced. Rejected layouts are D007. D009 holds the `UiButton` export.
