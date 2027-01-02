# AGENTS.md

After any change to this repo, start a background subagent to update agent docs before you finish. The subagent reads `.agents/skills/sync-agent-docs/SKILL.md`, updates `AGENTS.md` and `.agents/` so they match the code, and appends to `.agents/decisions.md`. It does not edit product code.

Before you add, remove, or rewrite a module, public API, doc, or decision, read `.agents/decisions.md`. Do not reintroduce, duplicate, or undo a decision recorded there unless the user asks for that change. When they do, append a new entry that supersedes the old one. Do not delete history.

npm workspace. The root package is private (`shadalaya`). Workspaces are `packages/*` and `apps/*`. Public packages are `@shadalaya/theme`, `@shadalaya/core`, and `@shadalaya/react`. `@shadalaya/rich-text` and `@shadalaya/react-editor` are ready for release but still private until their first publish (D042). `@shadalaya/playground` and `@shadalaya/editor-webview` are private apps and are not published. This is not a compatibility layer for `@therms/atalaya`.

**Remember**: Code quality is not negotiable. Clear, maintainable code enables rapid development and confident refactoring.

## Commands

- `npm install`
- `npm run build` — `npm run build -w` for `@shadalaya/theme`, `@shadalaya/core`, `@shadalaya/rich-text`, `@shadalaya/react`, `@shadalaya/react-editor`, and `@shadalaya/editor-webview`. Not the playground. `theme` has no compile step. The other packages run `tsc`. The app runs Vite and writes `apps/editor-webview/dist/editor.html` (D047).
- `npm run typecheck` — builds core, rich-text, react, and react-editor first, then typechecks theme, core, rich-text, react, react-editor, and editor-webview. React, react-editor, and editor-webview resolve the other packages' types from `dist`, which is gitignored. Does not typecheck `apps/playground`.
- `npm test` — Vitest, in two projects: `unit` and `browser`. `browser` needs Google Chrome installed (D039); `npx vitest run --project unit` skips it. Includes the browser tests in `apps/editor-webview`, not `apps/playground`.
- `npm run test:consumer` — `scripts/consumer-test.mjs` packs every package, installs them into fresh Next, Vite, and React 18 apps outside the workspace, and builds them (the React 18 app is also typechecked and rendered). Needs `npm run build` first and network. Runs in the GitHub Actions verify job, so it gates publish. It renders something from every component and editor module, so add a new module there (D031, D042). It first runs `node scripts/forward-refs.mjs --check` (D034).
- `npm run dev` — `npm run dev -w @shadalaya/playground`. Imports built packages, so run `npm run build` first.
- `npm run changeset` — record a version bump. `npm run version-packages` applies it locally. GitHub Actions (`.github/workflows/release.yml`) publishes automatically on `main` after verify passes (`npm run release`), so pushing a version bump publishes it. There is no npm token; renaming the repo or that file breaks publishing. See the Publishing section in the root README. D013, D022, and D035 hold that. A new package is published by hand and trusted before its PR merges (D042).

Run typecheck and tests before you finish a code change. Format only files you edited.

## Where to read next

Read these only when the task needs them. They are not loaded every turn.

- `.agents/decisions.md` — choices already made, including what was rejected. Read before changing structure or docs.
- `.agents/architecture.md` — package ownership and who may import whom. Read before adding or moving a package.
- `.agents/conventions.md` — TypeScript and API shape used in this repo. Read before writing new source.
- `.agents/skills/sync-agent-docs/SKILL.md` — update these docs after a change.
- `docs/reliability-plan.md` — proposal, not decided, for making the packages reliable for downstream apps. Read before reliability work; `.agents/decisions.md` wins where they differ.

## Boundaries

- `@shadalaya/theme` is CSS only. `@shadalaya/core` has no React. `@shadalaya/rich-text` has no dependencies. `@shadalaya/react` depends on `core` and does not bundle theme CSS. `@shadalaya/react-editor` is the only package that imports Tiptap. The app imports the theme CSS once. The map is in `.agents/architecture.md`.
- `@shadalaya/react` and `@shadalaya/react-editor` support React 18 and 19. Every component is wrapped for refs; see `.agents/conventions.md` before adding or regenerating one (D034).
- Do not add a CJS build, a package bundler, Turborepo, Nx, or a custom link script. D003 and D004 hold that.
- shadcn generates into the existing packages. D007 holds the rejected layouts. D008 holds the React source directories and public subpaths. D010 holds the stock theme and registry button.
- Read D037 before changing the saved rich text format. `packages/rich-text/README.md` has the format rules and the steps to change it.
- Read D038 before changing the editor package or upgrading Tiptap. `packages/react-editor/README.md` has the API and how to add a feature. Read D040 before changing mentions or the suggestion menu, D041 before changing toolbars, links, or `CommentEditor`, D047 before changing `defineMention`, D042 before changing keyboard shortcuts, D043 before changing `DocumentEditor`, the slash menu, or callouts, D044 before changing images or uploads, D045 before changing tables or toolbar menus, and D046 before changing the block handle or block actions.
- Read D047 before changing `apps/editor-webview`. Installed apps depend on the messages in its `src/bridge.ts`, which its README describes.
- Do not add `CLAUDE.md`, Copilot instruction files, or Cursor rules to mirror this file. D001 holds that.
- `packages/*/dist/` and `apps/*/dist/` are gitignored build output and may be stale. Do not treat them as source, and do not rebuild or delete them unless asked.

## Done

A change is done when `npm run typecheck` and `npm test` pass, and any new public behavior has a test that imports the source, under `packages/` or, for the mobile editor page, in `apps/editor-webview`.
