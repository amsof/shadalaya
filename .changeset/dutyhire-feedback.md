---
"@shadalaya/react": minor
---

`InputGroup` takes `size="touch"`, the 44px touch size that `Button`, `Input`, and `SelectTrigger` already have. In a touch group the input fills the group's height, so the whole 44px is tappable.

An invalid `Field` now colours only `FieldLabel`, `FieldTitle`, and `FieldError`. Before, the colour was set on the whole field, so outline buttons, pickers, and typed input text inside it turned red. Loose text inside an invalid `Field` no longer turns red.

`AlertDialogContent` always renders its backdrop. Base UI skipped the backdrop when the alert dialog was nested in another dialog, such as one opened from a `Sheet`, so the sheet behind was not dimmed.

`AlertDialogContent` keeps a 1rem margin on each side on narrow screens. At a 320px viewport it ran edge to edge.
