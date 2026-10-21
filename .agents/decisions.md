# Decisions

Append-only log for agents. Read it before adding or restoring a design, doc, or public API. Each entry has an id, a date, a status (`active` or `superseded by D-…`), the choice, and what must not come back. Supersede by adding a new entry. Do not delete or rewrite an old one.

## D001 — 2026-10-20 — active

Instructions live in `AGENTS.md` plus `.agents/`. `AGENTS.md` is the short index. Architecture, conventions, and this log are read on demand.

Do not add `CLAUDE.md`, Copilot instruction files, or Cursor rules that mirror them.

## D002 — 2026-10-20 — active

After a change, a background docs subagent runs `.agents/skills/sync-agent-docs/SKILL.md`. It edits the file that owns the fact. It appends a decision only when a behavior, boundary, or doc rule was added, removed, or replaced. It does not copy one rule into two files.

Do not skip the sync because the change looked small. Do not have the subagent edit product code.

## D003 — 2026-10-20 — active

npm workspaces. Published packages live under `packages/*`. The playground lives under `apps/*`. One lockfile. Internal dependencies use `*`. npm links the local workspace. It does not support the `workspace:` protocol. Node is 22 or newer. npm is 11 or newer.

Do not add pnpm, Turborepo, Lerna, Nx, or a custom link script.

## D004 — 2026-10-20 — active

JavaScript packages compile with `tsc` only. ESM. One file per module. No package bundler and no CJS build. `@shadalaya/theme` ships source CSS and has no JavaScript build.

Do not add Rollup, tsup, or a UMD bundle to make the packages "easier to consume."

## D005 — 2026-10-20 — active

The split is `theme`, `core`, and `react`. `react` depends on `core`. `theme` is not a JavaScript dependency of `react`. The app imports theme CSS once. There is no `@therms/atalaya` compatibility shim.

Do not merge the packages back into one publishable bundle. Do not make `core` import React. Do not add a shim that pretends Shadalaya is Atalaya.

## D006 — 2026-10-20 — active

Vitest is the test runner. Root `npm test` runs it. The include is `packages/**/*.test.ts`. The playground is not part of `npm test`. A change is not done until `npm test` passes, and new public behavior has a test.

Do not add a second runner. Do not treat the playground as the test suite.

## D007 — 2026-10-20 — active

The shadcn CLI is a generator into `@shadalaya/react` plus `@shadalaya/theme`. Committed component source uses relative `.js` imports, not aliases.

Do not use `shadcn init --monorepo`. Do not add a `packages/ui` package. Do not let the playground own primitives. Do not overwrite the Atalaya Button. Do not recommend pnpm or Turborepo for this wiring.

## D008 — 2026-10-20 — active; `ui-button` internal rule superseded by D009

Supersedes the convention that generated primitives are flat files in `packages/react/src/`.

`@shadalaya/react` source is `src/components/`, `src/hooks/`, and `src/utils/`. `src/index.ts` stays the named barrel. Public `exports` are `"."` plus an explicit subpath per public module. Internal modules are not exported. The directory map is in `.agents/architecture.md`.

Do not put generated primitives back in a flat `src/`. Do not publish a `"./*"` wildcard. D007 still holds: relative `.js` imports, and do not overwrite the Atalaya Button. `ui-button` stays internal.

## D009 — 2026-10-20 — active

Supersedes the D008 sentence that `ui-button` stays internal.

`@shadalaya/react` exports the existing registry button from the named barrel as `UiButton` and `uiButtonVariants`. Public `Button` stays the Atalaya button. There is no `./ui-button` subpath. The playground still must not own primitives.

Do not drop `UiButton` back to an internal-only module. Do not rename it to `Button`. Do not add a `./ui-button` wildcard or subpath unless a later decision says so.
