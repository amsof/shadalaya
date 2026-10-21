import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { Button, Dialog, Separator, buttonVariants } from "./src/index.js"

describe("public components", () => {
  it("renders the registry button", () => {
    const html = renderToStaticMarkup(
      createElement(Button, { variant: "destructive" }, "destructive"),
    )

    expect(html).toContain("bg-destructive")
    expect(html).toContain("destructive")
    expect(buttonVariants({ size: "icon" })).toContain("size-8")
  })

  it("renders a horizontal separator and keeps a caller class", () => {
    const html = renderToStaticMarkup(
      createElement(Separator, { className: "my-4" }),
    )

    expect(html).toContain('data-slot="separator"')
    expect(html).toContain('data-orientation="horizontal"')
    expect(html).toContain("my-4")
    expect(html).toContain("bg-border")
  })

  it("exports the registry dialog", () => {
    expect(typeof Dialog).toBe("function")
  })

})
