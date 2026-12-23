import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Command, CommandDialog } from "./src/index.js"

describe("CommandDialog", () => {
  it("leaves no title in the page while closed", () => {
    const html = renderToStaticMarkup(
      createElement(CommandDialog, { open: false, children: createElement(Command) }),
    )

    expect(html).not.toContain("Command Palette")
  })
})
