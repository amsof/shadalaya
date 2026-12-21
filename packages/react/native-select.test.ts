import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { NativeSelect, NativeSelectOption } from "./src/index.js"

function render(size?: "sm" | "default" | "touch") {
  return renderToStaticMarkup(
    createElement(
      NativeSelect,
      { size },
      createElement(NativeSelectOption, { value: "a" }, "A")
    )
  )
}

/** The class names on the first element with this `data-slot`. */
function slotClasses(html: string, slot: string) {
  const tag = html.match(new RegExp(`<[a-z]+[^>]*data-slot="${slot}"[^>]*>`))
  return tag?.[0].match(/\sclass="([^"]*)"/)?.[1]?.split(" ") ?? []
}

describe("NativeSelect size", () => {
  it("touch makes the select 44px, and the wrapper and chevron follow it", () => {
    const html = render("touch")

    expect(html).toContain('data-size="touch"')
    expect(slotClasses(html, "native-select")).toContain("data-[size=touch]:h-11")
    // The chevron centres on the wrapper, which takes its height from the select.
    expect(slotClasses(html, "native-select-wrapper")).not.toContain("h-11")
    expect(slotClasses(html, "native-select-icon")).toContain("top-1/2")
  })

  it("keeps 32px as the default", () => {
    const html = render()

    expect(html).toContain('data-size="default"')
    expect(slotClasses(html, "native-select")).toContain("h-8")
  })
})
