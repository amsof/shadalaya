# @shadalaya/react

## 1.0.3

### Patch Changes

- 9b84071: `DialogContent` and `AlertDialogContent` no longer grow their grid track to fit long nowrap content. Both popups now set `grid-cols-1`, so a direct child with `truncate` text truncates instead of running past the dialog's edge. A `className` with its own `grid-cols-*` still wins.

## 1.0.2

### Patch Changes

- Updated dependencies to their latest compatible versions, including three majors with no required code changes: `lucide-react` (0.545.0 → 1.89.0, brand icons removed, none used here), `react-day-picker` (9.11.1 → 10.0.2, calendar classNames unchanged), and, for the playground's toolchain, `@vitejs/plugin-react` (5.1.0 → 6.3.1, Babel replaced by oxc, no Babel options were configured). `recharts` stays pinned to an exact version, now 3.11.3, matching the upstream shadcn chart registry. `typescript` is unchanged.

## 1.0.1

### Patch Changes

- 705d1b0: Toasts now paint above an open Dialog, Sheet, AlertDialog, or Drawer. `ToastViewport` moves from `z-50` to `z-60`. Before, a modal's portal mounted after the toast portal at the same `z-50`, so it covered the toasts and their Close and action buttons could not be clicked. Toasts also paint above popovers, menus, and tooltips.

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

### Patch Changes

- Updated dependencies [7a9e1b4]
  - @shadalaya/core@1.0.0
