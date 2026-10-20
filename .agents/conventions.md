# Conventions

Match the surrounding file. These are the rules an agent cannot safely guess.

## Modules

- Packages are ESM (`"type": "module"`).
- The private root package has `"version": "0.0.0"`. npm install fails without it. Do not remove it.
- Do not add `allowScripts`. `npm approve-scripts` writes a field that makes `npm install` throw `Invalid Version`. esbuild's binary still runs via its optional native package.
- Relative imports in TypeScript use a `.js` suffix. Use `import type` when the syntax requires it.
- `core` and `react` compile with `tsc`. One output file per source file. `declaration` and `sourceMap` are on. Config extends `tsconfig.base.json`.
- `theme` ships the CSS files in the package root. It has no compile step.
- Tests import source, not `dist/`. A test next to a package imports that package's `src/` by relative path. Do not point tests at a bundle.
- Keep tests out of the emit `tsconfig.json`. Typecheck them with a sibling `tsconfig.test.json` (`noEmit`) and include that file in the package `typecheck` script. A new `*.test.ts` must be listed there or `npm run typecheck` will not see it.

## Public API

- Named exports from each package's `src/index.ts`. No default-export barrel.
- `theme` exports CSS paths only: `@shadalaya/theme/tokens.css` and `@shadalaya/theme/tailwind.css`.
- `react` and `react-dom` are peer dependencies of `@shadalaya/react`, not dependencies.
- New public behavior needs a test under `packages/`. Playground code is not a test.

## shadcn output

- Generated primitives live in `packages/react/src/components/`. Hooks live in `src/hooks/`. `cn` lives in `src/utils/`. Named exports. No `"use client"`. D008 holds that.
- CLI aliases `#components`, `#lib`, `#hooks`, and utils `#lib/cn` are `paths` in `packages/react/tsconfig.json`. Playground-local `#components`, `#lib`, and `#hooks` are `paths` in `apps/playground/tsconfig.json`.
- Do not add `package.json#imports` for those aliases. On npm 11.16, an out-of-date lock plus version-less nested lock entries throws `Invalid Version` during install.
- Style generated components with standard utilities such as `data-[orientation=…]`. Do not add `shadcn/tailwind.css` to theme.
- Do not add the `cn` or `shadcn` npm packages unless a later component needs them.

## Leave this split

- Do not add a linter, a Prettier config, a CJS build, or a bundler for the packages unless asked.
- Do not reformat files you did not change.
- Comments explain a boundary the types do not show. Do not restate the function name.
