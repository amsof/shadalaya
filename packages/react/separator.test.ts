import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { Button, Dialog, Separator, UiButton, uiButtonVariants } from "./src/index.js"

describe("public components", () => {
  it("keeps the Atalaya button variants", () => {
    const html = renderToStaticMarkup(
      createElement(Button, { variant: "critical" }, "critical"),
    )

    expect(html).toContain("bg-destructive")
    expect(html).toContain("critical")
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

  it("exports the registry button without replacing the Atalaya button", () => {
    expect(typeof UiButton).toBe("function")
    expect(Button).not.toBe(UiButton)
    expect(uiButtonVariants({ size: "icon" })).toContain("size-8")
  })
})
