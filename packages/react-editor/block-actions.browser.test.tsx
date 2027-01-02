import { createRichText, type RichText, type RichTextNode } from "@shadalaya/rich-text"
import { beforeEach, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { DocumentEditor } from "./src/index.js"

const textbox = () => page.getByRole("textbox", { name: "Page" })
const handle = () => page.getByRole("button", { name: "Block actions" })
const saved = vi.fn<(value: RichText) => void>()
const p = (text: string): RichTextNode => ({ type: "paragraph", content: [{ type: "text", text }] })
const rule = { type: "horizontalRule" }
const shown = () =>
  saved.mock.lastCall?.[0].doc.content?.map((block) => block.content?.[0]?.text ?? block.type).join(" ")

beforeEach(async () => {
  saved.mockClear()
  await render(
    <>
      {/* Tests load no Tailwind, and the handle has to be beside the text. */}
      <style>{`.relative{position:relative;margin-left:2rem} .absolute{position:absolute} .left-0{left:0} .-translate-x-1\\/2{translate:-50%} p{margin:0;padding-left:1rem;line-height:24px}`}</style>
      <DocumentEditor
        aria-label="Page"
        defaultValue={createRichText({ type: "doc", content: [p("one"), p("two"), rule, p("four")] }, "document")}
        onValueChange={saved}
      />
    </>,
  )
})

it("moves blocks by keyboard and keeps the cursor in them", async () => {
  await userEvent.click(textbox().getByText("one"))
  await userEvent.keyboard("{End}{Alt>}{Shift>}{ArrowDown}{ArrowDown}{/Shift}{/Alt}!")
  expect(shown()).toBe("two horizontalRule one! four")
  await userEvent.keyboard("{Alt>}{Shift>}{ArrowUp}{ArrowUp}{ArrowUp}{/Shift}{/Alt}?")
  expect(shown()).toBe("one!? two horizontalRule four")
})

it("moves, copies and deletes the block beside the handle", async () => {
  await userEvent.click(textbox().getByText("one"))
  await userEvent.hover(textbox().getByText("two"))
  await userEvent.click(handle())
  await userEvent.click(page.getByRole("menuitem", { name: "Move down" }))
  expect(shown()).toBe("one horizontalRule two four")
  await expect.element(textbox()).toHaveFocus()

  await userEvent.hover(textbox().getByText("four"))
  await userEvent.click(handle())
  await expect.element(page.getByRole("menuitem", { name: "Move down" })).toHaveAttribute("aria-disabled", "true")
  await userEvent.click(page.getByRole("menuitem", { name: "Duplicate" }))
  expect(shown()).toBe("one horizontalRule two four four")

  await userEvent.hover(textbox().getByText("one"))
  await userEvent.click(handle())
  await userEvent.click(page.getByRole("menuitem", { name: "Delete" }))
  expect(shown()).toBe("horizontalRule two four four")
})

it("moves a block by dragging its handle", async () => {
  await userEvent.click(textbox().getByText("one"))
  await userEvent.hover(textbox().getByText("one"))
  await userEvent.dragAndDrop(handle(), textbox().getByText("four"), { targetPosition: { x: 200, y: 18 } })
  await expect.poll(shown).toBe("two horizontalRule four one")
  await expect.element(page.getByRole("menu")).not.toBeInTheDocument()
})
