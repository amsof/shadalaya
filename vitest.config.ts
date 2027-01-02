import tailwindcss from "@tailwindcss/vite"
import { playwright } from "@vitest/browser-playwright"
import { defineConfig } from "vitest/config"

const source = (path: string) => new URL(`./packages/${path}`, import.meta.url).pathname

// Tests run on source, so a package's imports of the others must not resolve to `dist`.
const alias = [
  { find: /^@shadalaya\/(core|rich-text|react|react-editor)$/, replacement: source("$1/src/index.ts") },
  { find: /^@shadalaya\/react\/(utils|hooks)\/(.+)$/, replacement: source("react/src/$1/$2.ts") },
  { find: /^@shadalaya\/react\/([^/]+)$/, replacement: source("react/src/components/$1.tsx") },
]
const exclude = ["apps/playground/**", "**/dist/**", "**/node_modules/**"]
const browserTests = "{packages,apps}/**/*.browser.test.tsx"

export default defineConfig({
  test: {
    projects: [
      {
        resolve: { alias },
        test: {
          name: "unit",
          include: ["packages/**/*.test.{ts,tsx}"],
          exclude: [...exclude, browserTests],
        },
      },
      {
        // For tests that import a stylesheet to measure layout.
        plugins: [tailwindcss()],
        resolve: { alias },
        test: {
          name: "browser",
          include: [browserTests],
          exclude,
          browser: {
            enabled: true,
            headless: true,
            screenshotFailures: false,
            // The installed Chrome, which GitHub's runners have too, so nothing is downloaded.
            provider: playwright({ launchOptions: { channel: "chrome" } }),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
})
