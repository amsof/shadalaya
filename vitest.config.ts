import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    include: ["packages/**/*.test.ts"],
    exclude: ["apps/**", "**/dist/**", "**/node_modules/**"],
  },
})
