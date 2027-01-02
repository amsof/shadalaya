# @shadalaya/react

## 1.5.0

### Minor Changes

- Add `DialogBody` and `AlertDialogBody`. In a dialog taller than the screen, the body scrolls while the title, the close X and the footer stay in view, and the dialog opens at the top. Dialogs without one are unchanged.

## 1.4.1

### Patch Changes

- A `DialogContent` or `AlertDialogContent` taller than the screen now stops 1rem from the top and bottom and scrolls. Before, it ran off both edges, so its title and buttons could not be reached. A `max-h-*` or `overflow-*` class of your own still wins.

## 1.4.0

### Minor Changes

- `PopoverContent` takes `anchor`, like `align` and `side`. It positions the popover against an element, a ref, or any object with `getBoundingClientRect`, instead of the trigger. A suggestion menu can use it to open at the text cursor.

## 1.3.2

### Patch Changes

- 1470c04: Support React 18. `ref` now reaches every component, including between the package's own components (it was silently `null` before), and TypeScript apps on `@types/react` 18 can use `Badge`, `Item`, `Marker`, `BubbleContent`, `BreadcrumbLink`, and `ButtonGroupText` again. React 19 apps get the same runtime code as before.

## 1.3.1

### Patch Changes

- 3ddfe83: Fix `next build` failures when a Server Component imports a module that needs the client (`InputGroup`, `ToggleGroup`, `Calendar`, `Carousel`, `Sidebar`, `Command`, and others): they are now marked `"use client"`. A closed `CommandDialog` no longer leaves its title and description in the page. The setup in the README now includes the Tailwind `@source` line.

## 1.3.0

### Minor Changes

- cb13a9b: Add `size="touch"` (44px) to `ComboboxInput`, `ComboboxChips`, `Toggle`, `ToggleGroup`, and `TabsList`. Defaults are unchanged. `ComboboxInput`'s `size` replaces the native `size` attribute in its types, as on `Input`.

## 1.2.0

### Minor Changes

- fbcb0f9: `NativeSelect` takes `size="touch"`, a 44px select like `Button`, `Input`, `SelectTrigger` and `InputGroup` (D015). The height is on the `<select>`, so the wrapper grows with it and the chevron stays centred on the text. Previously the only way to get 44px was a wrapper `min-h-11`, which left the select at 32px and the chevron about 6px low.

## 1.1.0

### Minor Changes

- 7218046: `InputGroup` takes `size="touch"`, the 44px touch size that `Button`, `Input`, and `SelectTrigger` already have. In a touch group the input fills the group's height, so the whole 44px is tappable.
  
  An invalid `Field` now colours only `FieldLabel`, `FieldTitle`, and `FieldError`. Before, the colour was set on the whole field, so outline buttons, pickers, and typed input text inside it turned red. Loose text inside an invalid `Field` no longer turns red.
  
  `AlertDialogContent` always renders its backdrop. Base UI skipped the backdrop when the alert dialog was nested in another dialog, such as one opened from a `Sheet`, so the sheet behind was not dimmed.
  
  `AlertDialogContent` keeps a 1rem margin on each side on narrow screens. At a 320px viewport it ran edge to edge.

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
