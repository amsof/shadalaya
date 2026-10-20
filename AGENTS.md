# AGENTS.md

After any change to this repo, start a background subagent to update agent docs before you finish. The subagent reads `.agents/skills/sync-agent-docs/SKILL.md`, updates `AGENTS.md` and `.agents/` so they match the code, and appends to `.agents/decisions.md`. It does not edit product code.

Before you add, remove, or rewrite a module, public API, doc, or decision, read `.agents/decisions.md`. Do not reintroduce, duplicate, or undo a decision recorded there unless the user asks for that change. When they do, append a new entry that supersedes the old one. Do not delete history.

pnpm workspace. The root package is private (`shadalaya`). Workspaces are `packages/*` and `apps/*`. Public packages are `@shadalaya/theme`, `@shadalaya/core`, and `@shadalaya/react`. `@shadalaya/playground` is private and is not published. This is not a compatibility layer for `@therms/atalaya`.

## Commands

- `pnpm install`
- `pnpm build` — `packages/*` only. `theme` has no compile step. `core` and `react` run `tsc`.
- `pnpm typecheck` — `packages/*` only. Does not typecheck `apps/playground`.
- `pnpm test` — Vitest. Includes `packages/**/*.test.ts`. Does not include `apps/playground`.
- `pnpm dev` — the playground. Imports built packages, so run `pnpm build` first.
- `pnpm changeset` — record a version bump. `pnpm version-packages` applies it. `pnpm release` builds, then publishes.

Run typecheck and tests before you finish a code change. Format only files you edited.

## Where to read next

Read these only when the task needs them. They are not loaded every turn.

- `.agents/decisions.md` — choices already made, including what was rejected. Read before changing structure or docs.
- `.agents/architecture.md` — package ownership and who may import whom. Read before adding or moving a package.
- `.agents/conventions.md` — TypeScript and API shape used in this repo. Read before writing new source.
- `.agents/skills/sync-agent-docs/SKILL.md` — update these docs after a change.

## Boundaries

- `@shadalaya/theme` is CSS only. `@shadalaya/core` has no React. `@shadalaya/react` depends on `core` and does not bundle theme CSS. The app imports the theme CSS once. The map is in `.agents/architecture.md`.
- Do not add a CJS build, a package bundler, Turborepo, Nx, or a custom link script. D003 and D004 hold that.
- Do not add `CLAUDE.md`, Copilot instruction files, or Cursor rules to mirror this file. D001 holds that.
- `packages/*/dist/` is gitignored build output and may be stale. Do not treat it as source, and do not rebuild or delete it unless asked.

## Done

A change is done when `pnpm typecheck` and `pnpm test` pass, and any new public behavior has a test under `packages/` that imports that package's source.
