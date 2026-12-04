# @shadalaya/react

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
