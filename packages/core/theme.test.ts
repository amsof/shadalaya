import { isThemeMode } from "./src/index.js"

import { describe, expect, it } from "vitest"

describe("isThemeMode", () => {
  it("accepts the public theme modes and rejects anything else", () => {
    expect(isThemeMode("light")).toBe(true)
    expect(isThemeMode("dark")).toBe(true)
    expect(isThemeMode("dim")).toBe(false)
  })
})
