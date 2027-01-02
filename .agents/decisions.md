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

## D006 — 2026-10-20 — active; include pattern superseded by D039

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

## D010 — 2026-10-20 — active

Supersedes D007's "do not overwrite the Atalaya Button", D008's leftover sentence that `ui-button` stays internal, D009's `UiButton` / `uiButtonVariants` export and the rule that public `Button` stays the Atalaya button, and the architecture and conventions sentences that said theme must not own the registry palette and must not import `shadcn/tailwind.css`.

`@shadalaya/theme` is the stock shadcn base-nova neutral theme (`cssVariables: true`). `@shadalaya/react` components are the current base-nova registry source. Public `Button` is that registry button. There is no Atalaya button and no `UiButton`. Later look-and-feel changes are manual edits to a copied registry file, not a second component.

Still in force: no `packages/ui`, no `shadcn init --monorepo`, the playground does not own primitives, no CJS build, no package bundler, no `"./*"` wildcard, relative `.js` imports, no `CLAUDE.md`.

Do not restore Atalaya tokens, an Atalaya Button, or a dual button export.

## D011 — 2026-10-20 — active

Supersedes the D010 sentence that forbids restoring Atalaya tokens, only for an opt-in file. `tokens.css` stays the stock base-nova neutral theme.

`@shadalaya/theme/atalaya.css` overrides shadcn semantic color variables with Atalaya hex values from `colors-light.css` and `colors-dark.css`. It is not imported by `tokens.css`, `tailwind.css`, or the playground. Atalaya names that shadcn does not use stay in a comment, prefixed `--atly-`. No Atalaya utilities, radius scale, or `@theme` block.

Do not put those overrides back into `tokens.css`. Do not uncomment the `--atly-` block. Do not add a second button.

## D012 — 2026-10-20 — active

Supersedes only the D011 sentence that `@shadalaya/theme/atalaya.css` is not imported by the playground. The rest of D011 stays in force, including the stock `tokens.css` rule and "do not uncomment `--atly-`".

`apps/playground/src/index.css` imports `@shadalaya/theme/atalaya.css` after `tokens.css`, so the playground demo uses the Atalaya semantic-color override and is not the stock palette. `tokens.css` and `tailwind.css` still do not import it. That import is the demo, not the published default.

## D013 — 2026-10-23 — active; manual publish trigger superseded by D022; Bitbucket and `NPM_TOKEN` superseded by D035

`main` is the only release branch. Bitbucket (`bitbucket-pipelines.yml`, image `node:22`) is the only CI. The default pipeline and every pull request run `npm ci`, `npm run typecheck`, `npm test`, and `npm run build`. They do not publish. After verify on `main`, a manual **Publish to npm** step runs only when `BITBUCKET_BRANCH` is `main` and the secured repo variable `NPM_TOKEN` is set. It runs `npm ci`, sets the npm auth token, then `npm run release`. CI does not run `changeset version` or `version-packages`, and it does not push version commits or git tags. A person bumps versions locally and merges that commit to `main`, then starts the manual step. The procedure stays in the root README Publishing section and `.changeset/README.md`.

Do not publish from any branch other than `main`, from tags, or from a custom pipeline. Do not auto-version in CI. Do not add a second CI system.

## D014 — 2026-10-23 — active; Bitbucket mention superseded by D035

Root `npm run typecheck` builds `@shadalaya/core` before it typechecks `@shadalaya/theme`, `@shadalaya/core`, and `@shadalaya/react`. `@shadalaya/react` imports `@shadalaya/core`, and core exports types from `./dist/index.d.ts`. `dist` is gitignored, so a clean checkout has no declarations until that build. D013 still holds: Bitbucket stays the only CI and still runs `npm run typecheck`.

Do not typecheck react against core before core's `dist` exists. Do not commit `dist` so CI can skip the build.

## D015 — 2026-12-03 — active; `InputGroup` no-touch-size clause superseded by D024

`touch` is the 44px size, and it means 44px on every component that has it: `Button` `size="touch"` (`h-11`) and `size="icon-touch"` (`size-11`), `Input` `size="touch"`, and `SelectTrigger` `size="touch"`. The name says what the size is for, a touch target. It is not `lg` because Button's registry `lg` is 36px (`h-9`) and stays that way, so an `lg` that meant 44px on Input or Select would disagree with Button. `Input`'s `size` prop replaces the native `size` attribute. `InputGroupInput` omits `size`, and `InputGroup` has no touch size and stays `h-8`. These are manual edits to copied registry files (D010) in `button.tsx`, `input.tsx`, `input-group.tsx`, and `select.tsx`.

Do not rename `touch` to `lg` or `xl`. Do not give it a different height on one component. Do not change Button `lg` to 44px. Do not restore the native `size` attribute on `Input`. Do not drop these edits when regenerating those files with the shadcn CLI.

## D016 — 2026-12-03 — active

`Button` takes `pending`. A pending button ignores presses but keeps focus: it sets Base UI `focusableWhenDisabled`, so it renders `aria-disabled`, not `disabled`, and stays in the tab order while its action runs. It also sets `aria-busy` and `data-pending`. `pending` wins over `disabled`. A plain `disabled` button is still natively disabled. Any `aria-disabled` button fades like a `disabled` one (`aria-disabled:opacity-50`) but keeps pointer events, so a hover tooltip on a focusable disabled button still works. Base UI already blocks its presses. The spinner is a `Loader2Icon` with `data-slot="button-spinner"`, `aria-hidden`, and `data-icon="inline-start"`, not the `Spinner` component, because `Spinner` has `role="status"` and `aria-label="Loading"`, which would join the button's accessible name. While pending, the spinner replaces the button's other direct `svg` children, such as a leading icon or an icon button's icon. A trailing `data-icon="inline-end"` icon stays. The base class `data-pending:[&>svg:not([data-slot=button-spinner]):not([data-icon=inline-end])]:hidden` does this. In this repo this replaces the vendored shadcn skill's rule that Button has no pending prop.

Do not swap the icon for `Spinner` or give it a role or label. Do not render a pending button with native `disabled`, which drops focus mid-action. Do not let `disabled` win over `pending`. Do not restore `aria-disabled:pointer-events-none`, which breaks hover on a focusable disabled button. Do not show the spinner next to the icon it replaces.

## D017 — 2026-12-03 — active

`@shadalaya/theme`, `@shadalaya/core`, and `@shadalaya/react` are 1.0.0, released together. From 1.0.0 they follow semver: `major` for a breaking change, `minor` for new behavior, `patch` for a fix. This replaces the 0.x rule in the root README that used `minor` for breaking changes. Versions stay independent per package. The procedure stays in the root README Publishing section.

Do not ship a breaking change as a `minor` or `patch` bump. Do not go back to the 0.x rule.

## D018 — 2026-12-03 — active

Supersedes only the D003 sentence "Internal dependencies use `*`", for published dependencies. The rest of D003 stays in force.

`@shadalaya/react` depends on `@shadalaya/core` with a caret range on core's major, now `^1.0.0`. With `*`, a fresh install of react 1.x could pull a future core 2.x and break. A core major therefore needs a react release that widens the range. npm workspaces still link the local core, because its version satisfies the range.

Do not put `*` back on a published internal dependency. Do not release a core major without a react release that accepts it. Do not add the `workspace:` protocol or a link script to keep linking.

## D019 — 2026-12-04 — active

The toast layer is `z-60`, one step above the `z-50` modal and popup layer. `ToastViewport` in `packages/react/src/components/toast.tsx` sets it. Dialog, Sheet, AlertDialog, and Drawer overlays and popups are `fixed z-50`. The Toaster's portal mounts once at app start. A modal's portal mounts on open, so it lands later in `body`, and at an equal z-index the later node paints on top. Toasts and their Close and action buttons were hidden under an open modal. Each toast's `z-[calc(1000-var(--toast-index))]` only orders toasts inside the viewport's stacking context, so it does not help. Toasts now also paint above popovers, menus, and tooltips, which are also `z-50`. That is intended. The `Sonner` export is untouched because sonner sets its own z-index. This is a manual edit to a copied registry file (D010). `packages/react/layering.test.ts` covers it.

Do not put `ToastViewport` back to `z-50`. Do not fix toast layering by re-appending the toast portal after a modal opens, which depends on mount order. Do not drop this edit when regenerating `toast.tsx` with the shadcn CLI.

## D020 — 2026-12-12 — active

`@shadalaya/theme` does not depend on the `shadcn` package. `packages/theme/shadcn.css` is a verbatim copy of shadcn 4.24.1 `dist/tailwind.css` under a header with the MIT license, and `packages/theme/tailwind.css` imports it. A downstream app was installing the whole shadcn CLI (`ts-morph`, `execa`, `dotenvx`, `cross-spawn`) for one CSS file. This reverses the conventions rule that theme depends on `shadcn`. The refresh steps are in `.agents/conventions.md`.

Do not put `shadcn` back as a dependency, optional dependency, or peer dependency. An optional dependency still installs by default, and an optional peer could leave the import unresolved. Copy the whole file, not only the data variants.

## D021 — 2026-12-13 — active

The `DialogContent` and `AlertDialogContent` popups set `grid-cols-1`. Both popups are grids, and their implicit `auto` track grew to a child's min-content width, so nowrap text such as `truncate` inside a plain wrapper `div` ran past the dialog's edge. A `className` with its own `grid-cols-*` still wins. These are manual edits to copied registry files (D010) in `dialog.tsx` and `alert-dialog.tsx`. `packages/react/dialog-width.test.ts` covers it. `Alert` and `AlertDialogHeader` are grids of their own and can still let nowrap content overflow inside them. That is known and was left unchanged.

Do not drop `grid-cols-1` from either popup, including when regenerating those files with the shadcn CLI.

## D022 — 2026-12-13 — active; Bitbucket mention superseded by D035

Supersedes only the manual trigger in D013: the **Publish to npm** step being manual, and a person starting it. The rest of D013 stays in force.

The publish step runs automatically on `main` after verify passes, so pushing a version bump to `main` publishes it. Commit 637fd3d removed `trigger: manual` from `bitbucket-pipelines.yml`.

Do not add `trigger: manual` back to the publish step. Do not describe publishing as a manual step.

## D023 — 2026-12-20 — active

An invalid `Field` colours only its label text. `fieldVariants` no longer sets `data-[invalid=true]:text-destructive` on the whole Field. `FieldLabel` and `FieldTitle` set `group-data-[invalid=true]/field:text-destructive`. `FieldError` was already `text-destructive`. `FieldDescription` keeps `text-muted-foreground`. Colour on the group cascaded into every child, so an outline `Button`, a picker trigger, and typed `Input` text inside an invalid Field turned red (computed `rgb(204, 56, 24)` in the browser). The control still shows the error through its own `aria-invalid` border and ring. This is a manual edit to a copied registry file (D010) in `field.tsx`. `packages/react/field.test.ts` covers it.

Do not put `text-destructive` back on the Field root. Do not colour `FieldDescription` or the controls through the Field. Do not drop this edit when regenerating `field.tsx` with the shadcn CLI.

## D024 — 2026-12-20 — active

Supersedes only the D015 clause "`InputGroup` has no touch size and stays `h-8`". The rest of D015 stays in force: `touch` is 44px on every component that has it, it is not `lg`, Button `lg` stays 36px, and `InputGroupInput` still omits `size`.

`InputGroup` takes `size?: "default" | "touch"`, default `"default"`, and renders `data-size`. Touch adds `data-[size=touch]:min-h-11` to the root. It is a min-height, not `h-11`, so the existing `h-auto` rules for a textarea or a block-aligned addon still let the group grow, and a single-line group is exactly 44px. `InputGroupInput` sets `h-auto`, `min-h-8`, and `self-stretch` under `group-data-[size=touch]/input-group`, so the input fills the group's height and the whole 44px is tappable, with a 32px floor when a block addon stacks the group. `InputGroupAddon` also sets `self-stretch` under the same variant. An inline icon addon is 28px tall, and its click handler is what focuses the input, so without it a tap in the strip above or below the icon did nothing (browser-confirmed). `InputGroupButton` and `InputGroupTextarea` sizes are unchanged. This is a manual edit to a copied registry file (D010) in `input-group.tsx`. `packages/react/pending-and-touch.test.ts` covers it.

Do not use `h-11` for the touch group, which would clip a textarea or block addon. Do not drop `self-stretch` from the touch input or addon, which leaves dead strips in the 44px target. Do not add a `size` prop to `InputGroupInput`. Do not give the touch group a height other than 44px. Do not drop this edit when regenerating `input-group.tsx` with the shadcn CLI.

## D025 — 2026-12-20 — active

`AlertDialogContent` renders `<AlertDialogOverlay forceRender />`. Base UI's `DialogBackdrop` does not render when its dialog is nested inside another dialog, such as an alert dialog opened from a `Sheet`, unless it gets `forceRender`. In the browser no overlay existed and the sheet behind was not dimmed. An alert dialog demands an answer, so it always dims what is behind it. `Dialog` and `Sheet` are unchanged and keep Base UI's single backdrop when nested. This is a manual edit to a copied registry file (D010) in `alert-dialog.tsx`. `packages/react/alert-dialog-backdrop.test.ts` covers it.

Do not remove `forceRender` from the alert dialog overlay. Do not add it to `Dialog` or `Sheet` without the user asking. Do not drop this edit when regenerating `alert-dialog.tsx` with the shadcn CLI.

## D026 — 2026-12-20 — active

The `AlertDialogContent` popup is `w-[calc(100%-2rem)]`, not `w-full`. At a 320px viewport the popup ran edge to edge (x 0 to 320). The `max-w-xs` and `sm:max-w-sm` caps and `grid-cols-1` (D021) are unchanged. It is a width, not `DialogContent`'s `max-w-[calc(100%-2rem)]`, because that would put two max-width classes in conflict with the size caps. This is a manual edit to a copied registry file (D010) in `alert-dialog.tsx`. `packages/react/dialog-width.test.ts` covers it.

Do not go back to `w-full`. Do not add a second `max-w-*` class to get the gutter. Do not drop this edit when regenerating `alert-dialog.tsx` with the shadcn CLI.

## D027 — 2026-12-20 — active

Declined: a 44px close X on `SheetContent`. A downstream app asked for it, but the 44px minimum is that app's policy, not this library's. The X is `size="icon-sm"` (28px), which passes WCAG 2.2 AA's 24px target size. A caller that needs 44px sets `showCloseButton={false}` and renders `<SheetClose render={<Button size="icon-touch" />}>`.

Do not add a close-button size prop to `SheetContent`. Do not change the default close button size without the user asking.

## D028 — 2026-12-21 — active

`NativeSelect` takes `size?: "sm" | "default" | "touch"`. `touch` sets `data-[size=touch]:h-11` and `pl-3` on the inner `<select>` (44px), so the wrapper `div` grows with it and the absolutely centred chevron stays aligned. A downstream app (DutyHire) asked for `size="lg"`, a `selectClassName` prop, or a stretched wrapper, because `min-h-11` passed in `className` lands on the wrapper `div` (as in stock shadcn), which left the select at 32px with the chevron about 6px low. We took the gap as ours: D015 says `touch` is 44px on every component with a size, and `NativeSelect` was the one size-bearing control without it. We added `touch`, not `lg`, because D015 holds that `lg` is not 44px (Button `lg` is 36px). Declined: `selectClassName`, and making the select `h-full` or `min-h-full` to follow a wrapper min-height. `className` still goes to the wrapper. This is a manual edit to a copied registry file (D010) in `native-select.tsx`. `packages/react/native-select.test.ts` covers it.

Do not rename `touch` to `lg`. Do not add `selectClassName`. Do not make the select follow the wrapper's height. Do not drop this edit when regenerating `native-select.tsx` with the shadcn CLI.

## D029 — 2026-12-22 — active

Extends D015's `touch` (44px) to `ComboboxInput`, `ComboboxChips`, `Toggle` (and so `ToggleGroup`), and `TabsList`. Defaults are unchanged.

- `ComboboxInput` passes `size` to its `InputGroup` (D024). The prop replaces the native `size` attribute, as on `Input`.
- `ComboboxChips` touch is `min-h-11`, not `h-11`, so wrapped chips grow it. Its chips and remove buttons are 32px at touch.
- `Toggle` touch is `h-11 min-w-11`.
- `TabsList` touch is 44px tall for a horizontal list. Its triggers sit inset, so each has a `::before` box that makes the whole 44px tappable. Vertical triggers get `min-h-11` instead.

These are manual edits to copied registry files (D010) in `combobox.tsx`, `toggle.tsx`, and `tabs.tsx`. `packages/react/control-sizes.test.ts` covers them, and `apps/playground/src/components/control-sizes.tsx` shows them.

Do not use a fixed height on the touch chips. Do not drop the triggers' `::before` box, which leaves dead strips in the 44px target. Do not restore the native `size` attribute on `ComboboxInput`. Do not change the default sizes. Do not drop these edits when regenerating those files with the shadcn CLI.

## D030 — 2026-12-23 — active

Supersedes the conventions rule "No `"use client"`". A module that holds state or context, attaches handlers, or reads parts off a client object (`cmdk`, `@shadcn/react` compounds) starts with `"use client"`. A module that exports a server-callable helper, such as the `cva` variants in `button`, `badge`, and `toggle`, stays unmarked. Published `@shadalaya/react` 1.3.0 had no directives, and `next build` failed when a Server Component imported it. `components.json` stays `rsc` false, so regenerating with the shadcn CLI must not lose the directive.

Do not remove the directives, including when regenerating. Do not mark a module whose helpers a server calls.

## D031 — 2026-12-23 — active; Bitbucket mention superseded by D035

`npm run test:consumer` (`scripts/consumer-test.mjs`) packs `core`, `theme`, and `react`, installs the tarballs into fresh Next and Vite apps outside the workspace, and builds them. It checks that component classes and the `data-theme` `dark:` selector are in the built CSS. The Next page is a Server Component that renders something from every component module, and it throws if one is missed. It needs `npm run build` first and network. It runs in the Bitbucket verify step after the build, so it gates publish. This adds to the D013 verify steps and leaves D022 in force. Tests under `packages/` still import source, and D006 still holds. The READMEs require the app's `@source` line for `@shadalaya/react/dist`, and the script uses that same CSS setup.

Do not drop it from the verify step. Do not add a component module without rendering it there. Do not run the consumer apps inside the workspace, where npm links would hide packaging faults. Do not drop the `@source` line from the READMEs.

## D032 — 2026-12-23 — active

The `dark:` variant in `packages/theme/tokens.css` is `&:is(.dark *, [data-theme="dark"] *)`. The variables already switched under `[data-theme="dark"]`, but `dark:` utilities matched `.dark` only. This is a manual edit to the stock theme (D010). `packages/theme/dark.test.ts` covers it.

Do not restore the stock `.dark`-only variant, including when the shadcn CLI rewrites `tokens.css`.

## D033 — 2026-12-23 — active

`CommandDialog` renders its `sr-only` `DialogHeader`, with title and description, inside `DialogContent`. Outside it, a closed dialog left that text in the page. This is a manual edit to a copied registry file (D010) in `command.tsx`. `packages/react/command-dialog.test.ts` covers it.

Do not move the header outside `DialogContent`, including when regenerating `command.tsx`.

## D034 — 2026-12-23 — active

`@shadalaya/react` supports React 18 as well as 19. Requiring React 19 in a 2.0 was rejected because some downstream apps are still on 18. React 18 strips `ref` from plain function components, so every component in `packages/react/src/components/` is wrapped in `withRef` (`packages/react/src/utils/with-ref.ts`, not exported). It uses `forwardRef` only when React is older than 19 and otherwise returns the component unchanged. `scripts/forward-refs.mjs` applies the wrapper; run it again after regenerating shadcn source (D010). These are edits to copied registry files. A new component is wrapped too.

`@types/react` and `@types/react-dom` are optional peers of `@shadalaya/react`. `@shadcn/react` peers React 19, and without them npm nested React 19 types inside the package, which broke typecheck in React 18 apps.

This extends D031: `scripts/consumer-test.mjs` first runs `forward-refs.mjs --check`, and also builds a React 18 app that typechecks, renders in jsdom, and checks refs. `packages/react/with-ref.test.ts` covers the helper.

Known limits, accepted: on React 18, npm warns about `@shadcn/react`'s peer, and the hidden `MessageScrollerButton` stays visible to screen readers because React 18 drops `inert`.

Do not drop React 18 from the peer range or require React 19 without the user asking. Do not add or regenerate a component without `withRef`. Do not export `withRef`. Do not remove the optional `@types` peers. Do not drop the React 18 app or the `--check` step from the consumer test.

## D035 — 2026-12-31 — active

Supersedes only the Bitbucket and `NPM_TOKEN` parts of D013, and the Bitbucket mentions in D014, D022, and D031. The rest of those entries stays in force: `main` only, automatic publish after verify, no auto-versioning, and no version commits or tags pushed from CI.

The repository is `github.com/amsof/shadalaya`, public. It moved from Bitbucket (`thermsio/shadalaya`) because the user asked. `.github/workflows/release.yml` is the only CI. Every push and pull request runs verify on Node 22: `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, and `npm run test:consumer`. A push to `main` then runs the **Publish to npm** job on Node 24: `npm ci`, `node scripts/check-npm-trust.mjs`, and `npm run release`.

Publishing uses npm trusted publishing (OIDC), not a token. Each public package has a trusted publisher for the repository `amsof/shadalaya` and the workflow file `release.yml`, with no environment. `scripts/trust-github-publisher.sh` creates them; a person runs it, because npm asks for two-factor. `scripts/check-npm-trust.mjs` fails the publish job early when one is missing. Each public `package.json` has `repository`, `homepage`, and `bugs`. npm provenance needs `repository.url` to match the GitHub repository.

Do not add `bitbucket-pipelines.yml` or an `NPM_TOKEN` back. Do not rename the repository or `release.yml` without updating and rerunning the trust script. Do not set `registry-url` in `setup-node`: it writes an empty token and npm then skips OIDC. Do not add a public package without its trusted publisher and those `package.json` fields.

## D036 — 2027-01-01 — active

`PopoverContent` takes `anchor`, like `align` and `side`, and passes it to the Base UI Positioner. The coming `@shadalaya/react-editor` opens its @mention menu at the text cursor, which is not an element, so the trigger cannot place it. A second popover component was rejected because it would duplicate the styling. This is a manual edit to a copied registry file (D010) in `popover.tsx`. `packages/react/popover-anchor.test.ts` covers it.

Do not add a second popover for cursor-anchored menus. Do not drop this edit when regenerating `popover.tsx` with the shadcn CLI.

## D037 — 2027-01-01 — active

The saved rich text format is its own package, `@shadalaya/rich-text`, separate from `core`, so the format has its own version history. Web, mobile, and servers share it. Version 1 is Tiptap-shaped JSON limited by `packages/rich-text/src/spec.ts`.

Unknown nodes, marks, attributes, and enum values pass by default and are kept, so an older client does not lose what a newer one saved. Adding to the spec is therefore not a new `v`. `schema/v1.json` is generated: change `spec.ts`, then run `npx vitest run json-schema -u`. Every node and mark appears in a fixture.

The package is `"private": true` at 0.0.0 until a person has published it once by hand and run `scripts/trust-github-publisher.sh`. Both steps skip or refuse a private package, so that person removes `private` in their local checkout first. `scripts/check-npm-trust.mjs` fails the whole publish job when a public package is not trusted (D035). Its first public version is 0.1.0. D017's 1.0.0 covers only `theme`, `core`, and `react`.

Do not store HTML, Markdown, or Quill Delta, or add a second format for plain text only. Do not move the format into `core`. Do not reject or drop unknown content by default. Do not edit `schema/v1.json` by hand. Do not remove `private` on `main` before the first publish and the trust script.

## D038 — 2027-01-01 — active

Rich text editors and `EditorViewer` are their own package, `@shadalaya/react-editor`, on Tiptap 3. It is separate from `react` so apps without an editor do not install Tiptap. Mentions will live here, and `Textarea` in `react` is unchanged. It saves only `@shadalaya/rich-text` (D037), and is private until its first publish by the same steps as D037.

Tiptap opens a document with one unknown node as an empty page, and saving that would erase it. So content an editor cannot show is carried in placeholders (`unsupportedBlock`, `unsupportedInline`, `unsupportedMark`, and `extra` attributes) and saved back. The document resets only when the value changes from outside. `maxLength` is our own extension, because Tiptap's CharacterCount cuts saved documents that are too long. The code mark does not exclude other marks. All `@tiptap/*` packages are pinned to one exact version and upgraded together.

editorcn is MIT. ReUI and shadcn/studio blocks are paid.

Do not move the editor into `react`. Do not drop content an editor cannot show. Do not use Tiptap's CharacterCount. Do not use version ranges for `@tiptap/*`. Do not copy source from ReUI or shadcn/studio blocks.

## D039 — 2027-01-01 — active

Extends D006 and replaces its include pattern. Vitest stays the only runner, with two projects in `vitest.config.ts`. `unit` runs `packages/**/*.test.{ts,tsx}`. `browser` runs `*.browser.test.tsx` in real Chrome through Playwright. It uses the installed Google Chrome (`channel: "chrome"`), which GitHub runners have, so CI installs no browser.

Do not add a Playwright test runner or a browser download step to CI.
## D040 — 2027-01-01 — active

`defineMention` lives in `packages/react-editor/src/mention.ts` without `"use client"`, so a server component can pass definitions to `EditorViewer`. `editor-viewer.tsx` imports it, so it must not import Tiptap.

The mention node is our own. `@tiptap/extension-mention` was rejected because we would have replaced its attributes, Backspace, and HTML. Only `@tiptap/suggestion` is used. The node is in every editor, so mentions show even where nobody can add one.

The suggestion menu, which a later slash menu will share, uses our `Popover` with `anchor` (D036). It does its own searching instead of using Tiptap's `items`, and stores results with the trigger and query they answer, so results of `@` never appear under `#`. While a list loads, Enter does nothing. Escape stops propagating, so a surrounding Dialog stays open. Focus stays in the text.

Do not add `"use client"` or a Tiptap import to `mention.ts`. Do not add `@tiptap/extension-mention`. Do not search through Tiptap's `items`. Do not build a second menu for slash commands.

## D041 — 2027-01-02 — active

Every toolbar control is an `EditorButton` or `EditorCommandSelect` over named feature commands, so a custom feature gets the same button as a built-in one. A control whose command is missing throws, because rendering nothing would hide the mistake. `EditorToolbar` is Base UI's Toolbar, which makes it one tab stop with arrow keys between controls.

A link saves only `href`, limited to `http`, `https`, `mailto`, and `tel`. `packages/react-editor/src/lib/link-href.ts` is the one check, shared by the editor and `EditorViewer`; its pattern comes from the `rich-text` spec. The link form opens on an `editLink` editor event and is rendered by the feature's `Overlay`, so any button or shortcut can open it.

`CommentEditor` takes `toolbar="top" | "selection"` instead of having a second component. Controls for document blocks exist, but there is no `DocumentEditor` yet. Callout, image, and table features come later.

Do not build a toolbar button that bypasses feature commands. Do not render nothing for a missing command. Do not write our own roving focus. Do not save `target`, `rel`, `class`, or `title` on links, or check addresses anywhere else. Do not add a second comment editor for the selection toolbar.

## D042 — 2027-01-02 — active; `defineMention` signature superseded by D047

`@shadalaya/rich-text` and `@shadalaya/react-editor` are versioned 0.1.0 and stay `"private": true` (D037, D038), and `react-editor` depends on `rich-text` `^0.1.0`. A separate PR only removes `private`, so that other work can merge meanwhile. It must not merge until a person has published both by hand from its branch and trusted them with `scripts/trust-github-publisher.sh`. Otherwise `scripts/check-npm-trust.mjs` stops publishing for every package (D035).

`isEmpty` accepts `null`, because `null` is an empty field. `defineMention` is one signature with a conditional `toMention`. Overloads were rejected because they lose the item type of an inline async search.

A Ctrl or Cmd shortcut the editor handles stops at the text area, because apps, and our own `Sidebar` with Ctrl+B, listen for the same keys on `window`. Shortcuts it does not handle still reach the app.

This extends D031 and D034: the consumer test also packs both new packages and renders every editor module. For React 18 it sets up jsdom in a module imported before the library, because Base UI checks for `document` when it loads. Before this, its popups never mounted in that test.

Do not merge a newly public package before it is published and trusted. Do not turn `defineMention` back into overloads. Do not let a handled shortcut reach `window`. Do not import the library before the jsdom setup.

## D043 — 2027-01-02 — active

`DocumentEditor` is the ready-made editor for the `document` profile. This replaces D041's note that there is none yet, and its note that callouts come later. It takes no `features` prop; another set of buttons is composed with `Editor`.

The slash menu is a feature, `slashMenu`. It lists every command that has a `slash` text, from all features, and hides those that cannot run at the cursor. So a custom feature joins it without registration. It reuses the mention suggestion menu (D040) through the feature field `suggestion`, which any feature can use for a menu on another character. Suggestion menus never open in code, where the trigger characters are ordinary text. The order of `defaultFeatures.document` is the order of the slash menu.

A callout is one node with a `tone`, changed through a command select, `EditorCalloutSelect`.

Do not add a separate list of slash menu items or a second popup. Do not open suggestion menus in code. Do not add a node per callout tone. Do not add `features` to `DocumentEditor`. Do not reorder `defaultFeatures.document` without meaning to reorder the menu.

## D044 — 2027-01-02 — active

An image node holds a `fileId`, never a URL, because addresses expire and each platform builds its own. The app gives `fileUrl` to show images and `uploadFile` to add them. Without `uploadFile`, saved images show but none can be added. This replaces D041's note that images come later.

An upload in progress or failed is a ProseMirror decoration, not a node, so a saved document never refers to a file that is not there. `onSubmit` is held back while a file uploads, and apps get `onUploadingChange` to hold back their own save button. The upload UI in `packages/react-editor/src/lib/uploads.ts` is plain DOM, because ProseMirror draws widgets outside React.

An image pasted from another page by URL is dropped. A paste that also has text is taken as text, because spreadsheets add a picture of the copied cells. The pixel size is saved when the browser can read it, so mobile can lay out before loading.

Do not save a URL on an image. Do not put an unfinished upload in the document. Do not rewrite the upload UI as a React component. Do not upload the picture from a paste that has text.

## D045 — 2027-01-02 — active

Table actions are in a toolbar menu, `EditorTableMenu`, not a floating menu over the table, so keyboard and touch can reach them and they cover no text. It is built on `EditorCommandMenu`, a generic menu of actions that joins D041's `EditorButton` and `EditorCommandSelect`. Commands that cannot run at the cursor are left out. This replaces D041's note that tables come later.

Tiptap's table nodes are narrowed to what the format saves. A row needs a cell, cells have no alignment, pasted column widths are ignored, and columns cannot be resized. Merging cells is not offered, because few people find it and every platform has to draw it, but saved spans are kept.

A table inserted at the end of the document gets a paragraph below it, so there is somewhere to type. Tiptap's TrailingNode was rejected because it would add an empty paragraph to every saved document.

Do not add a floating table menu. Do not add cell alignment, column widths, or cell merging to the editor alone. Do not drop saved spans. Do not add TrailingNode.

## D046 — 2027-01-02 — active

The feature `blockActions` moves, duplicates, and deletes whole blocks. Its handle, `packages/react-editor/src/lib/block-handle.tsx`, is our own. Tiptap's drag-handle extension was rejected because it requires Tiptap's collaboration packages and Yjs.

The handle follows the mouse pointer, or else the cursor, so it also works by touch. It acts on top-level blocks only. It is not a tab stop, because Alt+Shift+↑ and ↓ move blocks from the text. Its menu opens on click, not on press, because a press can start a drag.

Moving a block up or down moves its neighbor to the other side instead, so the cursor stays where it is in the text.

Do not add Tiptap's drag-handle extension. Do not make the handle a tab stop. Do not open its menu on press. Do not make the move commands delete and reinsert the block itself.

## D047 — 2027-01-02 — active

`apps/editor-webview` is a private Vite app that builds the editor as one offline file, `dist/editor.html`, for iOS, Android, and Flutter WebViews. It is an app, not a package, so D004's rule against bundling packages still holds. Root `build`, `typecheck`, and `npm test` cover it. This extends D039: browser tests may also live in `apps/editor-webview`.

The message types in `src/bridge.ts` are a contract with installed apps, which keep sending what they were built with. An `init` value the page cannot read gives an `error` message and opens no editor, because people would fill in an empty field and save over what is there. The page's Content-Security-Policy lets it load only images, so a saved document cannot make it call anywhere else.

`defineMention` is overloads again, which supersedes that part of D042. The overload with a required `toMention` comes first, because a missing property rules it out before TypeScript settles the item type. The conditional type lost the item type of an inline search without `toMention`. `packages/react-editor/mention.test.ts` covers both.

Do not remove or change a message, only add. Do not show an empty field for an unreadable value. Do not loosen the policy beyond images. Do not bundle the packages because this app is bundled. Do not reorder the `defineMention` overloads or bring back the conditional type.

## D048 — 2027-01-02 — active; undecided pinned footer superseded by D049

The `DialogContent` and `AlertDialogContent` popups set `max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain`. A centered popup taller than the screen ran off the top and bottom, so its title and buttons could not be reached (a downstream app's 912px dialog on a 1280x720 screen). A `className` with its own `max-h-*` or `overflow-*` still wins, and `CommandDialog` relies on that for its `overflow-hidden`. The whole popup scrolls, including the header, footer, and close X. A pinned footer is undecided and not part of this. Opening focuses the first tabbable element, so a tall popup whose only controls are in the footer, typical for an alert dialog, opens scrolled to the bottom. That is known and was left unchanged. Measured in Chrome at 1280x720, 375x667, and 667x375. These are manual edits to copied registry files (D010) in `dialog.tsx` and `alert-dialog.tsx`. `packages/react/dialog-height.test.ts` covers it.

Do not remove the height limit or the scrolling from either popup. Do not make them override a caller's `max-h-*` or `overflow-*`. Do not drop these edits when regenerating those files with the shadcn CLI.

## D049 — 2027-01-02 — active

`DialogBody` and `AlertDialogBody` are opt-in, and Cory asked for them. In a popup taller than the screen, the body scrolls while the title, close X, and footer stay in view. A tall popup whose only controls are in the footer now opens at the top. This settles the pinned footer D048 left undecided. A popup without a body is unchanged, so D048's whole-popup scrolling stays the default.

The body must be a direct child of the Content, or of a `form` that is. A popup that contains a body becomes a flex column, and a direct-child `form` becomes `display: contents`, so the form's own layout classes do not apply. Pinning needs a viewport at least 24rem high. On a shorter one, such as a landscape phone or high zoom, pinned parts would leave no room, so the whole popup scrolls instead.

A sticky footer on every dialog was rejected: it changes every app visibly, needs an opaque background, and the X still scrolls away. Making the Content a non-scrolling wrapper was rejected because it breaks the `className` apps put on it.

These are manual edits to copied registry files (D010) in `dialog.tsx` and `alert-dialog.tsx`. `packages/react/dialog-body.browser.test.tsx` covers them by measuring layout in Chrome. For that, the `browser` project (D039) has the Tailwind plugin, and a test imports `packages/react/browser-test.css`.

Do not pin the footer in a popup without a body. Do not make the Content a non-scrolling wrapper. Do not pin below 24rem. Do not drop these edits when regenerating those files with the shadcn CLI.
