import { createElement, type ReactElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxInput,
  Tabs,
  TabsList,
  TabsTrigger,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
} from "./src/index.js"

/** The class names and opening tag of the first element with this `data-slot`. */
function slot(element: ReactElement, name: string) {
  const html = renderToStaticMarkup(element)
  const tags = html.match(/<[a-z]+(?:\s+[^\s=>]+(?:="[^"]*")?)*\s*\/?>/g) ?? []
  const tag = tags.find((t) => t.includes(` data-slot="${name}"`))
  if (!tag) throw new Error(`no element with data-slot="${name}"`)
  return { tag, classes: tag.match(/\sclass="([^"]*)"/)?.[1]?.split(" ") ?? [] }
}

type Size = "default" | "touch" | undefined

const input = (size: Size) =>
  createElement(Combobox, null, createElement(ComboboxInput, { size }))

const chips = (size: Size) =>
  createElement(
    Combobox,
    { multiple: true, defaultValue: ["a"] },
    createElement(
      ComboboxChips,
      { size },
      createElement(ComboboxChip, null, "a"),
      createElement(ComboboxChipsInput),
    ),
  )

const group = (size: Size) =>
  createElement(
    ToggleGroup,
    { size },
    createElement(ToggleGroupItem, { value: "a" }, "A"),
  )

const tabs = (size: Size) =>
  createElement(
    Tabs,
    { defaultValue: "a" },
    createElement(
      TabsList,
      { size },
      createElement(TabsTrigger, { value: "a" }, "A"),
    ),
  )

describe("ComboboxInput size", () => {
  it("sizes the input group, not the native input", () => {
    expect(slot(input("touch"), "input-group").tag).toContain('data-size="touch"')
    expect(slot(input("touch"), "input-group-control").tag).not.toMatch(/\ssize="/)
  })

  it("keeps the 32px group by default", () => {
    expect(slot(input(undefined), "input-group").tag).toContain('data-size="default"')
  })
})

describe("ComboboxChips size", () => {
  it("is at least 44px, so wrapped chips can still grow it", () => {
    const { tag, classes } = slot(chips("touch"), "combobox-chips")

    expect(tag).toContain('data-size="touch"')
    expect(classes).toContain("data-[size=touch]:min-h-11")
    expect(classes).not.toContain("data-[size=touch]:h-11")
  })

  it("enlarges the chips and their remove buttons with it", () => {
    expect(slot(chips("touch"), "combobox-chip").classes).toContain(
      "group-data-[size=touch]/combobox-chips:h-8",
    )
    expect(slot(chips("touch"), "combobox-chip-remove").classes).toContain(
      "group-data-[size=touch]/combobox-chips:size-8",
    )
  })

  it("stays 32px by default", () => {
    const { tag, classes } = slot(chips(undefined), "combobox-chips")

    expect(tag).toContain('data-size="default"')
    expect(classes).toContain("min-h-8")
  })
})

describe("Toggle and ToggleGroup size", () => {
  it("touch is 44px", () => {
    const { classes } = slot(createElement(Toggle, { size: "touch" }), "toggle")

    expect(classes).toContain("h-11")
    expect(classes).toContain("min-w-11")
  })

  it("passes touch from the group to its items", () => {
    const item = slot(group("touch"), "toggle-group-item")

    expect(item.tag).toContain('data-size="touch"')
    expect(item.classes).toContain("h-11")
    expect(slot(group(undefined), "toggle-group-item").classes).toContain("h-8")
  })
})

describe("TabsList size", () => {
  it("touch makes a horizontal list 44px, with a 44px hit area per trigger", () => {
    const list = slot(tabs("touch"), "tabs-list")
    const trigger = slot(tabs("touch"), "tabs-trigger")

    expect(list.tag).toContain('data-size="touch"')
    expect(list.classes).toContain(
      "group-data-horizontal/tabs:data-[size=touch]:h-11",
    )
    expect(trigger.classes).toContain(
      "group-data-horizontal/tabs:group-data-[size=touch]/tabs-list:before:-inset-y-[4.5px]",
    )
    // A vertical list grows with its triggers instead.
    expect(trigger.classes).toContain(
      "group-data-vertical/tabs:group-data-[size=touch]/tabs-list:min-h-11",
    )
  })

  it("stays 32px by default", () => {
    const { tag, classes } = slot(tabs(undefined), "tabs-list")

    expect(tag).toContain('data-size="default"')
    expect(classes).toContain("group-data-horizontal/tabs:h-8")
  })
})
