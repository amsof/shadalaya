import { createElement, type ComponentProps } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { Button, Field, FieldLabel } from "./src/index.js"

function classesOf(html: string, slot: string) {
  const tag = html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0]
  if (!tag) throw new Error(`no element with data-slot="${slot}"`)

  return tag.match(/class="([^"]*)"/)?.[1]?.split(" ") ?? []
}

function destructiveText(classes: string[]) {
  return classes.filter((c) => c.endsWith("text-destructive"))
}

describe("field", () => {
  // Text colour set on the Field group cascades into every child, so an
  // invalid Field turned its outline Buttons and pickers red. Only the label
  // and the error should take the destructive colour.
  it("colours the label, not the whole group, when invalid", () => {
    // JSX accepts `data-*` props. createElement's prop types do not.
    const invalid = { "data-invalid": "true" } as ComponentProps<typeof Field>
    const html = renderToStaticMarkup(
      createElement(
        Field,
        invalid,
        createElement(FieldLabel, null, "Start date"),
        createElement(Button, { variant: "outline" }, "Pick a date"),
      ),
    )

    expect(destructiveText(classesOf(html, "field"))).toEqual([])
    expect(destructiveText(classesOf(html, "field-label"))).toEqual([
      "group-data-[invalid=true]/field:text-destructive",
    ])
    expect(destructiveText(classesOf(html, "button"))).toEqual([])
  })
})
