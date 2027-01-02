# Conventions

Match the surrounding file. These are the rules an agent cannot safely guess.

## Modules

- Packages are ESM (`"type": "module"`).
- The private root package has `"version": "0.0.0"`. npm install fails without it. Do not remove it.
- Do not add `allowScripts`. `npm approve-scripts` writes a field that makes `npm install` throw `Invalid Version`. esbuild's binary still runs via its optional native package.
- Relative imports in TypeScript use a `.js` suffix. Use `import type` when the syntax requires it.
- `core`, `rich-text`, `react`, and `react-editor` compile with `tsc`. One output file per source file. `declaration` and `sourceMap` are on. Config extends `tsconfig.base.json`.
- `theme` ships the CSS files in the package root. It has no compile step.
- Tests import source, not `dist/`. A test next to a package imports that package's `src/` by relative path. `@shadalaya/*` imports inside that source resolve to source too, through the aliases in `vitest.config.ts`. Do not point tests at a bundle. The exception is `npm run test:consumer`, which builds apps from the packed tarballs (D031).
- Keep tests out of the emit `tsconfig.json`. Typecheck them with a sibling `tsconfig.test.json` (`noEmit`) and include that file in the package `typecheck` script. A test that needs a real browser is named `*.browser.test.tsx` (D039). To measure layout, it imports `packages/react/browser-test.css`, which loads Tailwind and the theme (D049). A new test file (`.ts` or `.tsx`) must be listed there or `npm run typecheck` will not see it.

## Public API

- Named exports from each package's `src/index.ts`. No default-export barrel.
- `theme` exports CSS paths only: `@shadalaya/theme/tokens.css`, `@shadalaya/theme/tailwind.css`, and the opt-in `@shadalaya/theme/atalaya.css`.
- `react` and `react-dom` are peer dependencies of `@shadalaya/react` and `@shadalaya/react-editor`, not dependencies. `@types/react` and `@types/react-dom` are optional peers. Keep them: `@shadcn/react` peers React 19, and without them npm nested React 19 types inside the package and broke typecheck in React 18 apps (D034).
- React 18 and 19 are both supported. Every component in `packages/react/src/components/`, `packages/react-editor/src/components/`, and `packages/react-editor/src/lib/` is wrapped in `withRef` (the package's `src/utils/with-ref.ts`), so `ref` is not lost on 18. Wrap a new component. After regenerating with the shadcn CLI, run `node scripts/forward-refs.mjs`; `--check` only reports (D034).
- New public behavior needs a test under `packages/`. Tests of the mobile editor page are browser tests in `apps/editor-webview`, listed in its `tsconfig.json` (D047). Playground code is not a test.

## shadcn output

- Named exports. Where modules live is in `.agents/architecture.md`.
- A module that holds state or context, attaches handlers, or reads parts off a client object (`cmdk`, `@shadcn/react` compounds) starts with `"use client"`. A module that exports a server-callable helper, such as the `cva` variants in `button`, `badge`, and `toggle`, stays unmarked. Keep the directive when regenerating with the shadcn CLI (D030).
- `CommandDialog` keeps its `DialogHeader` inside `DialogContent`. Keep that when regenerating `command.tsx` (D033).
- The `dark:` variant in `tokens.css` matches under `.dark` and `[data-theme="dark"]`. This is a manual edit to the stock theme (D032).
- CLI aliases `#components`, `#lib`, `#hooks`, and utils `#lib/cn` are `paths` in `packages/react/tsconfig.json`. Playground-local `#components`, `#lib`, and `#hooks` are `paths` in `apps/playground/tsconfig.json`.
- Do not add `package.json#imports` for those aliases. On npm 11.16, an out-of-date lock plus version-less nested lock entries throws `Invalid Version` during install.
- `@shadalaya/theme` does not depend on the `shadcn` package. `packages/theme/shadcn.css` is a verbatim copy of its `dist/tailwind.css` under a header with the version and MIT license, and `tailwind.css` imports it. Do not edit the copied CSS by hand (D020).
- When regenerating components with the shadcn CLI, re-copy the whole of that file, update the version in the header, and check that the CLI did not re-add the `shadcn` dependency or the `shadcn/tailwind.css` import.
- `Button` has a `pending` prop, so the vendored shadcn skill's "Button has no `isPending`" rule does not apply here. Use `pending`, not `Spinner` plus `disabled` (D016). For a 44px control use `size="touch"` on `Button`, `Input`, `SelectTrigger`, `InputGroup`, `NativeSelect`, `ComboboxInput`, `ComboboxChips`, `Toggle`, `ToggleGroup`, or `TabsList`, or `size="icon-touch"` on an icon `Button` (D015, D024, D028, D029). Keep these edits when regenerating `combobox.tsx`, `toggle.tsx`, or `tabs.tsx`.
- `ToastViewport` is `z-60`, one layer above the `z-50` modals and popups, so toasts stay clickable over an open Dialog or Sheet (D019). The vendored shadcn skill's "no manual z-index on overlay components" rule is about app usage. It does not cover this source edit.
- `DialogContent` and `AlertDialogContent` set `grid-cols-1`, so nowrap content in a direct child stays inside the popup (D021). They also set `max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain`, so a tall popup scrolls instead of running off the screen (D048). With a `DialogBody` or `AlertDialogBody` as a direct child, or in a direct-child `form`, only the body scrolls (D049). Keep all of this when regenerating `dialog.tsx` or `alert-dialog.tsx`.
- `AlertDialogContent` renders its overlay with `forceRender`, so it dims a Sheet or Dialog behind it, and its popup is `w-[calc(100%-2rem)]` (D025, D026). Keep both when regenerating `alert-dialog.tsx`.
- An invalid `Field` colours `FieldLabel` and `FieldTitle`, not the Field root, so controls inside it keep their own colour (D023). Keep it when regenerating `field.tsx`.
- `PopoverContent` takes `anchor` and passes it to the Positioner. Keep it when regenerating `popover.tsx` (D036).
- `SheetContent`'s close X stays `icon-sm`. For a 44px close, set `showCloseButton={false}` and render `SheetClose` with `Button size="icon-touch"` (D027).
- Do not add the `cn` npm package. `cn` stays the local helper.

## Leave this split

- Do not add a linter, a Prettier config, a CJS build, or a bundler for the packages unless asked.
- Do not reformat files you did not change.
- Comments explain a boundary the types do not show. Do not restate the function name.
