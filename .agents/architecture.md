# Architecture

Public packages are `@shadalaya/theme`, `@shadalaya/core`, and `@shadalaya/react`. `@shadalaya/rich-text` and `@shadalaya/react-editor` are ready for release but still private until their first publish (D042). `@shadalaya/playground` and `@shadalaya/editor-webview` are private Vite apps. They are not published.

## Packages

| Path | Owns | Does not own |
| --- | --- | --- |
| `packages/theme` | Stock base-nova neutral tokens, `@theme` maps, `shadcn.css` (copy of `shadcn/tailwind.css`), optional `atalaya.css` | JavaScript, components |
| `packages/core` | Framework-agnostic helpers | React, DOM frameworks, CSS |
| `packages/rich-text` | The saved rich text format: spec table (`src/spec.ts`), `parseRichText`, normal form, plain text, `schema/v1.json`, `fixtures/v1` | React, an editor, rendering |
| `packages/react` | React components, local `cn`, generated primitives | Token values, an Atalaya compatibility shim |
| `packages/react-editor` | Rich text editors and `EditorViewer`, on Tiptap 3 | The saved format, primitives, `Textarea` |
| `apps/playground` | Tidewater port-operations demo: shell, views, lib data and navigation, routes, public images | Published packages, primitives, the theme palette |
| `apps/editor-webview` | The editor as one offline `dist/editor.html` for iOS, Android, and Flutter WebViews: the message contract (`src/bridge.ts`), the page (`src/app.tsx`), the single-file build and its Content-Security-Policy (`vite.config.ts`) (D047) | Editor features, the saved format, native app code |

## Imports

```text
apps/playground  →  @shadalaya/react, @shadalaya/react-editor
                 →  @shadalaya/theme   (CSS only)
                 →  date-fns, lucide-react, react-router-dom, recharts

apps/editor-webview → @shadalaya/react-editor, @shadalaya/rich-text
                    → @shadalaya/theme   (CSS only)

@shadalaya/react →  @shadalaya/core
                 →  @base-ui/react
                 →  @shadcn/react, cmdk, date-fns, embla-carousel-react,
                    input-otp, lucide-react, next-themes, react-day-picker,
                    react-resizable-panels, recharts, sonner

@shadalaya/react-editor → @shadalaya/react, @shadalaya/rich-text
                        → @tiptap/*, lucide-react
                        → @floating-ui/dom   (peer of @tiptap/suggestion)

@shadalaya/core  →  (nothing)
@shadalaya/rich-text → (nothing)
@shadalaya/theme →  tw-animate-css
```

`rich-text` must not import React, `core`, or Tiptap. `react` must not import `react-editor` or Tiptap.

`react` does not depend on `theme`. An app imports `@shadalaya/theme/tokens.css` and `@shadalaya/theme/tailwind.css` itself. A later web-components package may depend on `theme` and `core`. It must not depend on `react`.

`@base-ui/react` is the base-nova primitive package. `react` does not depend on `radix-ui`. `cn` stays the local `clsx` + `tailwind-merge` helper. It is not the `cn` npm package. The extra `react` dependencies above are runtime needs of the generated registry components, not a second primitive set.

## shadcn

The shadcn CLI generates into these packages. It is not a second workspace. `packages/react/components.json` and `apps/playground/components.json` use style `base-nova`, `rsc` false, an empty `tailwind.config`, `baseColor` `neutral`, and `iconLibrary` `lucide`. Both point `tailwind.css` at `packages/theme/tokens.css`. There is no `globals.css` in `react`. `packages/theme/tailwind.css` imports `tw-animate-css` and `./shadcn.css` (D020).

`@shadalaya/react` holds the current `base-nova` `registry:ui` components that have source. `form` has no registry source and is not a module. Public `Button` is the registry button in `src/components/button.tsx`. There is no second button and no `./ui-button` subpath. Sonner's toaster is exported as `Sonner` because `toast.tsx` already exports `Toaster`. Icons are `lucide-react`, the same names the registry placeholder maps to `lucide`. Later look-and-feel changes are manual edits to a copied registry file, not a second component. The playground does not own primitives.

### `react` source

| Path | Role |
| --- | --- |
| `packages/react/src/index.ts` | Named barrel |
| `packages/react/src/components/` | Registry component modules, including `button.tsx` |
| `packages/react/src/hooks/use-mobile.ts` | Hook module |
| `packages/react/src/utils/cn.ts` | Local `cn` |
| `packages/react/src/utils/with-ref.ts` | Internal, not exported. `forwardRef` on React < 19, otherwise the component unchanged (D034) |

Public `exports` are `"."` plus one explicit subpath per public module: `./button` → `./dist/components/button.js`, `./hooks/use-mobile`, `./utils/cn`. There is no `"./*"` wildcard. A new component module, here or in `react-editor`, is also rendered in `scripts/consumer-test.mjs` (D031, D042). `scripts/forward-refs.mjs` wraps the components in `withRef` (D034). Which modules carry `"use client"` is in `.agents/conventions.md`.

CLI `paths` in `packages/react/tsconfig.json`: `#components/*` → `./src/components/*`, `#lib/*` → `./src/utils/*`, `#hooks/*` → `./src/hooks/*`. D008 holds this layout.

`tokens.css` is the stock base-nova neutral palette (`:root`, `.dark`, and `[data-theme="dark"]`), and its `dark:` variant matches under both dark selectors (D032). `tailwind.css` imports `tw-animate-css` and `./shadcn.css`. `atalaya.css` is an opt-in override of shadcn semantic color variables. The other theme files do not import it. D012 holds the playground exception.

The playground is a Vite app with `react-router-dom`. It does not use Next.js. Views import UI from `@shadalaya/react` and `@shadalaya/react-editor`, not local copies. The `/editors` page shows the editors. Playground `aliases.ui` and `aliases.utils` are `@shadalaya/react`. Theme CSS imports in `apps/playground/src/index.css` stay the theme package entry points. That file imports `@shadalaya/theme/atalaya.css` after `tokens.css`, so the demo is not the stock palette. It also has an `@source` line for `packages/react/src` and one for `packages/react-editor/src`, so Tailwind v4 generates utilities used only inside those packages. It does not remap theme tokens. Rejected layouts are D007. D010 holds the stock theme and registry button.

## `react-editor` source

| Path | Role |
| --- | --- |
| `packages/react-editor/src/mention.ts` | Public `defineMention`. No `"use client"` and no Tiptap (D040) |
| `packages/react-editor/src/components/` | Public components |
| `packages/react-editor/src/features/` | One file per feature, or per small group such as `blocks.ts`. `comment.ts` and `defaults.ts` list them by profile |
| `packages/react-editor/src/hooks/` | Hooks. Only `use-editor-context` and `use-editor-command` are public |
| `packages/react-editor/src/lib/` | Internal. `document.ts` converts between the saved format and Tiptap. `link-href.ts` checks link addresses for the editor and the viewer, so it must not import Tiptap (D041). `image.tsx` has the image node and its popover, and `uploads.ts` has uploads in progress (D044). `block-handle.tsx` has the handle beside a block and its menu (D046) |
| `packages/react-editor/src/utils/with-ref.ts` | Private copy of `react`'s helper, which stays unexported (D034) |

`editor-viewer.tsx` must not import Tiptap, or a module that does, so a page that only displays content does not load the editor.
