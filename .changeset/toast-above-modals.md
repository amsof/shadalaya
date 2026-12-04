---
"@shadalaya/react": patch
---

Toasts now paint above an open Dialog, Sheet, AlertDialog, or Drawer. `ToastViewport` moves from `z-50` to `z-60`. Before, a modal's portal mounted after the toast portal at the same `z-50`, so it covered the toasts and their Close and action buttons could not be clicked. Toasts also paint above popovers, menus, and tooltips.
