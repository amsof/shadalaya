import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

const read = (file: string) => readFileSync(new URL(file, import.meta.url), "utf8")

const pkg = JSON.parse(read("./package.json")) as {
  dependencies: Record<string, string>
  files: string[]
}

describe("tailwind.css", () => {
  it("imports the bundled shadcn CSS, which is published", () => {
    expect(read("./tailwind.css")).toContain('@import "./shadcn.css";')
    expect(pkg.files).toContain("shadcn.css")
  })

  it("does not install the shadcn CLI", () => {
    expect(pkg.dependencies).not.toHaveProperty("shadcn")
  })

  it("keeps the variants the components use and the upstream license", () => {
    const css = read("./shadcn.css")

    expect(css).toContain("@custom-variant data-open")
    expect(css).toContain("@custom-variant data-disabled")
    expect(css).toContain("Copyright (c) 2023 shadcn")
  })
})
