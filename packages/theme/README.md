# @shadalaya/theme

Stock [shadcn/ui](https://ui.shadcn.com/) base-nova neutral CSS tokens and a Tailwind v4 theme. CSS only. No JavaScript, and no components.

This package does not depend on `@shadalaya/react`. An app imports the CSS once. React components do not bundle it.

## Install

```sh
npm install @shadalaya/theme
```

Peer runtime: Tailwind CSS v4. The package depends on `tw-animate-css`. The shadcn utility CSS that `tailwind.css` imports is copied into the package, so installing it does not install the shadcn CLI.

## Entries

| Import | What it is |
| --- | --- |
| `@shadalaya/theme/tokens.css` | Stock base-nova neutral palette. `:root`, `.dark`, and `[data-theme="dark"]`. |
| `@shadalaya/theme/tailwind.css` | Imports `tw-animate-css` and a bundled copy of `shadcn/tailwind.css`. |
| `@shadalaya/theme/atalaya.css` | Opt-in override of shadcn semantic colors with the Atalaya palette. |

```css
@import "tailwindcss";
@import "@shadalaya/theme/tailwind.css";
@import "@shadalaya/theme/tokens.css";
```

With `@shadalaya/react`, also add the `@source` line from its README.

Dark mode is the `dark` class or `data-theme="dark"` on an ancestor.

`atalaya.css` is not the published default. Import it after `tokens.css` only when an app wants that palette. `tokens.css` and `tailwind.css` do not import it. It does not restore Atalaya class names, utilities, or a radius scale.

There is no compile step. The published files are the source CSS.
