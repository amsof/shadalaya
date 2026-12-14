---
"@shadalaya/react": patch
---

`DialogContent` and `AlertDialogContent` no longer grow their grid track to fit long nowrap content. Both popups now set `grid-cols-1`, so a direct child with `truncate` text truncates instead of running past the dialog's edge. A `className` with its own `grid-cols-*` still wins.
