import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

const css = readFileSync(new URL("./tokens.css", import.meta.url), "utf8")

describe("dark variant", () => {
  it("matches both ancestors that switch the variables", () => {
    expect(css).toContain('@custom-variant dark (&:is(.dark *, [data-theme="dark"] *));')
  })
})
