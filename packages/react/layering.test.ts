import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { ToastProvider, ToastViewport } from "./src/index.js"

describe("layering", () => {
  it("puts the toast viewport above modal layers", () => {
    const html = renderToStaticMarkup(
      createElement(ToastProvider, null, createElement(ToastViewport)),
    )

    // Dialog, Sheet, AlertDialog, and Drawer overlays and popups are `z-50`.
    // A modal portal mounts after the toast portal, so at an equal layer it
    // paints over the toasts.
    expect(html).toContain('data-slot="toast-viewport"')
    expect(html).toContain("z-60")
    expect(html).not.toContain("z-50")
  })
})
