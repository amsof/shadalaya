# @shadalaya/theme

## 1.0.3

### Patch Changes

- 3ddfe83: `dark:` utilities now apply under `data-theme="dark"`, not only under `.dark`.

## 1.0.2

### Patch Changes

- e0b9568: `@shadalaya/theme` no longer depends on `shadcn`. The CSS that `tailwind.css` imported from it is now copied into the package, so installing the theme no longer installs the shadcn CLI and its dependencies. The compiled styles are the same. An app that imports or runs `shadcn` without listing it in its own `package.json` needs to add it.

## 1.0.1

### Patch Changes

- Updated dependencies to their latest compatible versions, including three majors with no required code changes: `lucide-react` (0.545.0 → 1.89.0, brand icons removed, none used here), `react-day-picker` (9.11.1 → 10.0.2, calendar classNames unchanged), and, for the playground's toolchain, `@vitejs/plugin-react` (5.1.0 → 6.3.1, Babel replaced by oxc, no Babel options were configured). `recharts` stays pinned to an exact version, now 3.11.3, matching the upstream shadcn chart registry. `typescript` is unchanged.

## 1.0.0

### Major Changes

- 7a9e1b4: First stable release. From 1.0.0 these packages follow semver: a breaking change is a major version.

  `@shadalaya/theme` and `@shadalaya/core` have no API changes since 0.1.0.

  `@shadalaya/react`:

  - **Breaking:** `Input`'s `size` prop is now `"default" | "touch"` and replaces the native numeric `size` attribute, also on `InputGroupInput`. A `size={20}`, or a wrapper typed `ComponentProps<"input">` that passes its props to `Input`, no longer typechecks.
  - `Button` takes `pending`: it ignores presses but keeps focus (`aria-disabled`, not `disabled`), sets `aria-busy` and `data-pending`, and shows a spinner in place of its leading icon (or an icon button's icon) that adds nothing to its accessible name. `pending` wins over `disabled`.
  - A `Button` that is disabled but focusable (`aria-disabled`) now fades like a natively disabled one. It still gets pointer events, so a hover tooltip on it works.
  - 44px sizes: `Button` `size="touch"` (h-11) and `size="icon-touch"` (size-11), `Input` `size="touch"`, and `SelectTrigger` `size="touch"`.
  - `@shadalaya/core` is now a `^1.0.0` dependency instead of `*`.
