import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

const source = readFileSync(new URL("./atalaya.css", import.meta.url), "utf8")
const live = source.replace(/\/\*[\s\S]*?\*\//g, "")

describe("atalaya.css", () => {
  it("overrides shadcn primary with the Atalaya main color", () => {
    expect(live).toMatch(/:root\s*\{[^}]*--primary:\s*#0c4494;/)
    expect(live).toMatch(/--primary:\s*#2f74e6;/)
  })

  it("does not apply Atalaya-only names", () => {
    expect(live).not.toMatch(/--atly-/)
    expect(live).not.toMatch(/--color-main\b/)
    expect(live).not.toMatch(/@theme|@utility/)
  })
})
