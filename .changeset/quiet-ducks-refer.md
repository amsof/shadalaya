---
"@shadalaya/react": patch
---

Support React 18. `ref` now reaches every component, including between the package's own components (it was silently `null` before), and TypeScript apps on `@types/react` 18 can use `Badge`, `Item`, `Marker`, `BubbleContent`, `BreadcrumbLink`, and `ButtonGroupText` again. React 19 apps get the same runtime code as before.
