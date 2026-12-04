---
"@shadalaya/react": minor
---

`Button` takes `pending`: it ignores presses but keeps focus (`aria-disabled`, not `disabled`), sets `aria-busy` and `data-pending`, and shows a spinner that adds nothing to its accessible name. `pending` wins over `disabled`. A disabled button that stays focusable (`aria-disabled`) now fades like a natively disabled one.

44px sizes: `Button` `size="touch"` (h-11) and `size="icon-touch"` (size-11), `Input` `size="touch"`, and `SelectTrigger` `size="touch"`. `Input`'s `size` prop replaces the native `size` attribute, also on `InputGroupInput`.
