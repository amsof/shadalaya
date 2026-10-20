# Decisions

Append-only log for agents. Read it before adding or restoring a design, doc, or public API. Each entry has an id, a date, a status (`active` or `superseded by D-…`), the choice, and what must not come back. Supersede by adding a new entry. Do not delete or rewrite an old one.

## D001 — 2026-10-20 — active

Instructions live in `AGENTS.md` plus `.agents/`. `AGENTS.md` is the short index. Architecture, conventions, and this log are read on demand.

Do not add `CLAUDE.md`, Copilot instruction files, or Cursor rules that mirror them.

## D002 — 2026-10-20 — active

After a change, a background docs subagent runs `.agents/skills/sync-agent-docs/SKILL.md`. It edits the file that owns the fact. It appends a decision only when a behavior, boundary, or doc rule was added, removed, or replaced. It does not copy one rule into two files.

Do not skip the sync because the change looked small. Do not have the subagent edit product code.

## D003 — 2026-10-20 — active

pnpm workspaces. Published packages live under `packages/*`. The playground lives under `apps/*`. One lockfile. Internal dependencies use `workspace:*`.

Do not add Turborepo, Lerna, Nx, or a custom link script.

## D004 — 2026-10-20 — active

JavaScript packages compile with `tsc` only. ESM. One file per module. No package bundler and no CJS build. `@shadalaya/theme` ships source CSS and has no JavaScript build.

Do not add Rollup, tsup, or a UMD bundle to make the packages "easier to consume."

## D005 — 2026-10-20 — active

The split is `theme`, `core`, and `react`. `react` depends on `core`. `theme` is not a JavaScript dependency of `react`. The app imports theme CSS once. There is no `@therms/atalaya` compatibility shim.

Do not merge the packages back into one publishable bundle. Do not make `core` import React. Do not add a shim that pretends Shadalaya is Atalaya.

## D006 — 2026-10-20 — active

Vitest is the test runner. Root `pnpm test` runs it. The include is `packages/**/*.test.ts`. The playground is not part of `pnpm test`. A change is not done until `pnpm test` passes, and new public behavior has a test.

Do not add a second runner. Do not treat the playground as the test suite.
