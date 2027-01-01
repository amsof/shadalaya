# AGENTS.md

After any change to this repo, start a background subagent to update agent docs before you finish. The subagent reads `.agents/skills/sync-agent-docs/SKILL.md`, updates `AGENTS.md` and `.agents/` so they match the code, and appends to `.agents/decisions.md`. It does not edit product code.

Before you add, remove, or rewrite a module, public API, doc, or decision, read `.agents/decisions.md`. Do not reintroduce, duplicate, or undo a decision recorded there unless the user asks for that change. When they do, append a new entry that supersedes the old one. Do not delete history.

npm workspace. The root package is private (`shadalaya`). Workspaces are `packages/*` and `apps/*`. Public packages are `@shadalaya/theme`, `@shadalaya/core`, and `@shadalaya/react`. `@shadalaya/rich-text` is marked private until its first publish (D037). `@shadalaya/playground` is private and is not published. This is not a compatibility layer for `@therms/atalaya`.

**Remember**: Code quality is not negotiable. Clear, maintainable code enables rapid development and confident refactoring.

## Commands

- `npm install`
- `npm run build` — `npm run build -w` for `@shadalaya/theme`, `@shadalaya/core`, `@shadalaya/rich-text`, and `@shadalaya/react`. Not the playground. `theme` has no compile step. The others run `tsc`.
- `npm run typecheck` — builds `@shadalaya/core` first, then typechecks theme, core, rich-text, and react. React resolves core types from `dist`, which is gitignored. Does not typecheck `apps/playground`.
- `npm test` — Vitest. Includes `packages/**/*.test.ts`. Does not include `apps/playground`.
- `npm run test:consumer` — `scripts/consumer-test.mjs` packs theme, core, and react, installs them into fresh Next, Vite, and React 18 apps outside the workspace, and builds them (the React 18 app is also typechecked and rendered). Needs `npm run build` first and network. Runs in the GitHub Actions verify job, so it gates publish. It renders something from every component module, so add a new module there (D031). It first runs `node scripts/forward-refs.mjs --check` (D034).
- `npm run dev` — `npm run dev -w @shadalaya/playground`. Imports built packages, so run `npm run build` first.
- `npm run changeset` — record a version bump. `npm run version-packages` applies it locally. GitHub Actions (`.github/workflows/release.yml`) publishes automatically on `main` after verify passes (`npm run release`), so pushing a version bump publishes it. There is no npm token; renaming the repo or that file breaks publishing. See the Publishing section in the root README. D013, D022, and D035 hold that.

Run typecheck and tests before you finish a code change. Format only files you edited.

## Where to read next

Read these only when the task needs them. They are not loaded every turn.

- `.agents/decisions.md` — choices already made, including what was rejected. Read before changing structure or docs.
- `.agents/architecture.md` — package ownership and who may import whom. Read before adding or moving a package.
- `.agents/conventions.md` — TypeScript and API shape used in this repo. Read before writing new source.
- `.agents/skills/sync-agent-docs/SKILL.md` — update these docs after a change.
- `docs/reliability-plan.md` — proposal, not decided, for making the packages reliable for downstream apps. Read before reliability work; `.agents/decisions.md` wins where they differ.

## Boundaries

- `@shadalaya/theme` is CSS only. `@shadalaya/core` has no React. `@shadalaya/rich-text` has no dependencies. `@shadalaya/react` depends on `core` and does not bundle theme CSS. The app imports the theme CSS once. The map is in `.agents/architecture.md`.
- `@shadalaya/react` supports React 18 and 19. Every component is wrapped for refs; see `.agents/conventions.md` before adding or regenerating one (D034).
- Do not add a CJS build, a package bundler, Turborepo, Nx, or a custom link script. D003 and D004 hold that.
- shadcn generates into the existing packages. D007 holds the rejected layouts. D008 holds the React source directories and public subpaths. D010 holds the stock theme and registry button.
- Read D037 before changing the saved rich text format. `packages/rich-text/README.md` has the format rules and the steps to change it.
- Do not add `CLAUDE.md`, Copilot instruction files, or Cursor rules to mirror this file. D001 holds that.
- `packages/*/dist/` is gitignored build output and may be stale. Do not treat it as source, and do not rebuild or delete it unless asked.

## Done

A change is done when `npm run typecheck` and `npm test` pass, and any new public behavior has a test under `packages/` that imports that package's source.
