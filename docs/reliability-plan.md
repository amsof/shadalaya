# Reliability plan

Written 2026-12-22 against `@shadalaya/react` 1.2.0, `@shadalaya/theme` 1.0.2, and `@shadalaya/core` 1.0.0. This is a proposal. Nothing here is a recorded decision until it lands in `.agents/decisions.md`.

**Goal:** a downstream app can install the packages, follow the README, and get working, styled, accessible components. An upgrade does not surprise it.

## Status (2026-12-23)

`@shadalaya/react` 1.3.0 is published, and it failed `next build` (problem 4). The fixes marked below are in the repo and **not yet published**. They wait on the `react` and `theme` patch changesets.

## What is wrong today

The evidence column describes the state when the plan was written. The status column is current.

| # | Problem | Evidence | Status |
| --- | --- | --- | --- |
| 1 | On React 18, `ref` is silently `null`, although the peer range is `>=18`. | Installed 1.2.0 with React 18.3.1: `Button`, `Input`, `Textarea`, and `Card` all returned `null`. No component uses `forwardRef`. This also affects focus management and form libraries that pass refs. | Open. Awaiting an answer on which React version downstream apps run. |
| 2 | The README setup is incomplete. | It never tells the app to import `tailwindcss` or to `@source` the package. The playground needs `@source` for component classes to be generated. | Fixed, not published. The root and react READMEs give the full CSS entry with `@source`; the theme README points to it. |
| 3 | `data-theme="dark"` is only half dark. | `tokens.css` switches the variables for it, but the `dark:` variant matches `.dark` descendants only. Both READMEs say either works. | Fixed, not published. |
| 4 | No module says `"use client"`. | Expected to fail when imported from a Next.js server component. **Not yet tested.** | Fixed, not published. Reproduced: 1.3.0 broke `next build`. |
| 5 | `CommandDialog` renders its title outside `DialogContent`. | Read in source. Likely leaves the dialog without an accessible name. **Not yet tested.** | Suspicion about the accessible name was wrong. The real bug, title and description left in the page while closed, is fixed, not published. |
| 6 | Nothing tests the packages as a consumer gets them. | Tests import source and render to static markup. CI does not build the playground. Problems 1 to 3 pass CI. | Partly fixed. `npm run test:consumer` builds Next and Vite apps from the tarballs. Browser tests, the React version matrix, and a CI playground build are not done. |
| 7 | A push to `main` publishes with no check of the packed tarball. | `bitbucket-pipelines.yml`. | Fixed in the repo. The consumer test runs in the verify step, so it gates publish. |

## Phase 0: ship what is ready

Done. `@shadalaya/react` 1.3.0 (the touch sizes) is released.

## Phase 1: fix what is broken

1. **React 18 refs.** Open. Decide first (see Decisions needed).
2. **Setup docs.** Give one complete CSS entry file in the root, react, and theme READMEs. Consider shipping the `@source` line inside a theme or react CSS entry so apps cannot forget it. *README part done; the CSS entry that carries `@source` is not.*
3. **Dark variant.** Make `dark:` match `[data-theme="dark"]` as well as `.dark`. *Done, not published.*
4. **`"use client"`.** Reproduce in a Next.js app, then add it to the modules that need it. This replaces the "no `use client`" convention. *Done, not published (D030).*
5. **`CommandDialog`.** Confirm with an accessibility check, then move the header inside the content. *Header moved, not published (D033). The accessible name was not the bug.*

Done when each has a test that fails on 1.2.0.

## Phase 2: stop it happening again

1. **Consumer fixtures.** `npm pack` all three packages, install the tarballs into a clean Vite app and a Next.js app, build, and check that component classes are in the CSS. Run on pull requests and before publish. *Done (D031).*
2. **Version matrix.** Run the fixtures on every React major the peer range claims. *Not done; the consumer test uses React 19 only.*
3. **Browser tests.** Real heights per size, keyboard and focus behaviour, light and dark, and automated accessibility checks. Start with form controls and overlays. *Not done.*
4. **Package checks.** `publint` and `are-the-types-wrong` on the tarballs.
5. **Playground.** Typecheck and build it in CI.

## Phase 3: consistent API

1. The non-breaking rows of the size sweep: `InputOTP`, `Menubar`, `CommandInput`, `Calendar`, sidebar buttons, pagination, `DialogFooter` close, `QuestionnaireInput`, list items.
2. The visual rows (padding, mobile text size, disabled and invalid states), one at a time, each called out in the changelog.
3. A written sizing and state contract, enforced by the browser tests.

## Phase 4: easy to adopt and upgrade

1. **Dependencies.** `recharts` is pinned exactly, so apps on another version get two copies. Use a caret range. Later, consider optional peers for heavy, single-component libraries (breaking, so 2.0).
2. **Package metadata.** Add `repository` and a `LICENSE` file to each package. Either ship `src` or stop emitting source maps that point to it.
3. **Docs.** Per-component usage and sizes, an upgrade guide, and a support policy (React, Tailwind, Node, browsers, how long old majors get fixes).
4. **Upstream drift.** Local edits to copied shadcn files are protected only by notes and tests. List them in one place and add a script that diffs against the registry before any regeneration.
5. **Release safety.** Git tags per release, and a prerelease (`next`) channel so one app can try a change first.

## Decisions needed

| Decision | Options | Recommendation |
| --- | --- | --- |
| React 18 | (a) Add `forwardRef` across components: keeps the promise, adds many local edits to copied files. (b) Require React 19 in a 2.0. | Find out what downstream apps run. If all are on 19, choose (b). If any is on 18, choose (a). |
| Heavy dependencies | Keep as dependencies, or optional peers in 2.0. | Keep until an app reports a size problem. |
| Auto-publish | Keep, or gate on consumer fixtures. | Keep it, and gate it (Phase 2). |

## Not covered

No audit yet of bundle size, server rendering output, right-to-left layout, or `@shadalaya/core` (one small theme helper today).
