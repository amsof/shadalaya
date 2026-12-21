import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import {
  Button,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Select,
  SelectTrigger,
  buttonVariants,
} from "./src/index.js"

/** The opening tag of the first element with this `data-slot`. */
function slotTag(html: string, slot: string) {
  const tags = html.match(/<[a-z]+(?:\s+[^\s=>]+(?:="[^"]*")?)*\s*\/?>/g) ?? []
  const tag = tags.find((t) => t.includes(` data-slot="${slot}"`))
  if (!tag) throw new Error(`no element with data-slot="${slot}"`)
  return tag
}

/** The class names on an opening tag. */
function classList(tag: string) {
  return tag.match(/\sclass="([^"]*)"/)?.[1]?.split(" ") ?? []
}

/** The rendered `<button …>` opening tag. */
function buttonTag(props: Parameters<typeof Button>[0]) {
  const html = renderToStaticMarkup(createElement(Button, props, "Save"))
  return { html, tag: html.slice(0, html.indexOf(">") + 1) }
}

describe("Button pending", () => {
  it("keeps focus, marks itself busy, and shows a spinner", () => {
    const { html, tag } = buttonTag({ pending: true })

    expect(tag).toContain('aria-disabled="true"')
    expect(tag).toContain('aria-busy="true"')
    expect(tag).toContain('data-pending="true"')
    expect(tag).not.toMatch(/\sdisabled(=|\s|>)/)
    expect(tag).not.toContain('tabindex="-1"')
    expect(html).toContain('data-icon="inline-start"')
    expect(html).toContain("animate-spin")
    expect(html).toContain("Save")
  })

  it("adds nothing to the button's name", () => {
    const { html } = buttonTag({ pending: true })

    expect(html).toContain('aria-hidden="true"')
    expect(html).not.toContain("Loading")
    expect(html).not.toContain('role="status"')
  })

  it("wins over disabled: still focusable", () => {
    const { tag } = buttonTag({ pending: true, disabled: true })

    expect(tag).toContain('aria-disabled="true"')
    expect(tag).toContain('aria-busy="true"')
    expect(tag).not.toMatch(/\sdisabled(=|\s|>)/)
  })

  it("leaves a plain disabled button natively disabled", () => {
    const { html, tag } = buttonTag({ disabled: true })

    expect(tag).toMatch(/\sdisabled(=|\s|>)/)
    expect(tag).not.toContain("aria-busy")
    expect(tag).not.toContain('data-pending="')
    expect(html).not.toContain("animate-spin")
  })

  it("renders no spinner when not pending", () => {
    const { html, tag } = buttonTag({ pending: false })

    expect(tag).not.toContain("aria-disabled=")
    expect(html).not.toContain("animate-spin")
  })

  it("fades a button that is disabled but focusable, and keeps its hover", () => {
    expect(buttonVariants()).toContain("aria-disabled:opacity-50")
    // A tooltip on a focusable disabled button needs pointer events.
    expect(buttonVariants()).not.toContain("aria-disabled:pointer-events-none")
  })

  it("puts the spinner in place of a leading or icon-button icon", () => {
    const { html } = buttonTag({
      pending: true,
      size: "icon",
      "aria-label": "Refresh",
    })

    expect(html).toContain('data-slot="button-spinner"')
    expect(buttonVariants()).toContain(
      "data-pending:[&>svg:not([data-slot=button-spinner]):not([data-icon=inline-end])]:hidden",
    )
  })
})

describe("touch sizes", () => {
  it("makes buttons 44px", () => {
    expect(buttonVariants({ size: "touch" })).toContain("h-11")
    expect(buttonVariants({ size: "icon-touch" })).toContain("size-11")
    expect(buttonVariants({ size: "lg" })).toContain("h-9")
  })

  it("makes an input 44px, and leaves the default at 32px", () => {
    const touch = renderToStaticMarkup(createElement(Input, { size: "touch" }))
    const plain = renderToStaticMarkup(createElement(Input))

    expect(touch).toContain('data-size="touch"')
    expect(touch).toContain("data-[size=touch]:h-11")
    expect(touch).not.toMatch(/\ssize="/)
    expect(plain).toContain('data-size="default"')
    expect(plain).toMatch(/[" ]h-8[" ]/)
  })

  it("lets a caller's height replace the input's default", () => {
    const html = renderToStaticMarkup(
      createElement(Input, { className: "h-10" }),
    )

    expect(html).toMatch(/[" ]h-10[" ]/)
    // No h-8 in any form: a variant like data-[size=default]:h-8 would beat h-10.
    expect(html).not.toContain("h-8")
  })

  it("makes a select trigger 44px", () => {
    const html = renderToStaticMarkup(
      createElement(Select, null, createElement(SelectTrigger, { size: "touch" })),
    )

    expect(html).toContain('data-size="touch"')
    expect(html).toContain("data-[size=touch]:h-11")
  })

  it("makes an input group at least 44px, with the input filling it", () => {
    const html = renderToStaticMarkup(
      createElement(
        InputGroup,
        { size: "touch" },
        createElement(InputGroupAddon, null, "@"),
        createElement(InputGroupInput),
      ),
    )
    const group = slotTag(html, "input-group")
    const addon = slotTag(html, "input-group-addon")
    const input = slotTag(html, "input-group-control")

    expect(group).toContain('data-size="touch"')
    // A minimum, so a textarea or block addon can still grow the group.
    expect(classList(group)).toContain("data-[size=touch]:min-h-11")
    expect(classList(input)).toContain("group-data-[size=touch]/input-group:h-auto")
    // Keeps the input at 32px when a block addon stacks the group.
    expect(classList(input)).toContain("group-data-[size=touch]/input-group:min-h-8")
    expect(classList(input)).toContain(
      "group-data-[size=touch]/input-group:self-stretch",
    )
    // The addon focuses the input on click, so it fills the height too.
    expect(classList(addon)).toContain(
      "group-data-[size=touch]/input-group:self-stretch",
    )
  })

  it("leaves the default input group at 32px", () => {
    const html = renderToStaticMarkup(
      createElement(InputGroup, null, createElement(InputGroupInput)),
    )
    const group = slotTag(html, "input-group")

    expect(group).toContain('data-size="default"')
    expect(classList(group)).toContain("h-8")
  })
})
