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

## Leave this split

- Do not add a linter, a Prettier config, a CJS build, or a bundler for the packages unless asked.
- Do not reformat files you did not change.
- Comments explain a boundary the types do not show. Do not restate the function name.
