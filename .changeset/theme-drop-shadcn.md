---
"@shadalaya/theme": patch
---

`@shadalaya/theme` no longer depends on `shadcn`. The CSS that `tailwind.css` imported from it is now copied into the package, so installing the theme no longer installs the shadcn CLI and its dependencies. The compiled styles are the same. An app that imports or runs `shadcn` without listing it in its own `package.json` needs to add it.
