---
"@shadalaya/react": patch
---

Fix `next build` failures when a Server Component imports a module that needs the client (`InputGroup`, `ToggleGroup`, `Calendar`, `Carousel`, `Sidebar`, `Command`, and others): they are now marked `"use client"`. A closed `CommandDialog` no longer leaves its title and description in the page. The setup in the README now includes the Tailwind `@source` line.
