---
"@shadalaya/react": minor
---

`NativeSelect` takes `size="touch"`, a 44px select like `Button`, `Input`, `SelectTrigger` and `InputGroup` (D015). The height is on the `<select>`, so the wrapper grows with it and the chevron stays centred on the text. Previously the only way to get 44px was a wrapper `min-h-11`, which left the select at 32px and the chevron about 6px low.
