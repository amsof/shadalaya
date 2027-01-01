import { createRichText, type RichText } from "@shadalaya/rich-text"
import { FieldLabel } from "@shadalaya/react/field"
import * as React from "react"
import { expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { Editor, EditorCharacterCount, EditorContent, EditorFooter, useEditorContext, type EditorProps } from "./src/index.js"

const textbox = () => page.getByRole("textbox")
const plain = (text: string): RichText =>
  createRichText({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text }] }] }, "comment")

function paste(text: string) {
  const clipboardData = new DataTransfer()
  clipboardData.setData("text/plain", text)
  textbox().element().dispatchEvent(new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }))
}

/** A parent that holds the value, like most forms. */
function Controlled({ initial = null, ...props }: Omit<EditorProps, "value"> & { initial?: RichText | null }) {
  const [value, setValue] = React.useState<RichText | null>(initial)
  return (
    <>
      <Editor
        aria-label="Comment"
        profile="comment"
        {...props}
        value={value}
        // A copy, as when the value goes through a store or a query cache.
        onValueChange={(next) => setValue(structuredClone(next))}
      >
        <EditorContent />
        <EditorFooter>
          <EditorCharacterCount />
        </EditorFooter>
      </Editor>
      <button onClick={() => setValue(plain("from server"))}>Load</button>
      <button onClick={() => setValue(null)}>Clear</button>
      <output>{value?.text}</output>
    </>
  )
}

it("saves what is typed, with styles, in our format", async () => {
  const onValueChange = vi.fn()
  await render(
    <Editor aria-label="Comment" profile="comment" onValueChange={onValueChange}>
      <EditorContent />
    </Editor>,
  )
  await userEvent.click(textbox())
  await userEvent.keyboard("a {ControlOrMeta>}b{/ControlOrMeta}bold")

  expect(onValueChange).toHaveBeenLastCalledWith({
    v: 1,
    profile: "comment",
    text: "a bold",
    doc: {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text: "a " },
            { type: "text", text: "bold", marks: [{ type: "bold" }] },
          ],
        },
      ],
    },
  })
})

it("keeps the cursor while a parent controls the value", async () => {
  await render(<Controlled />)
  await userEvent.click(textbox())
  await userEvent.keyboard("ac{ArrowLeft}b1")

  await expect.element(page.getByRole("status")).toHaveTextContent("ab1c")
})

it("shows a new value from outside, and can be cleared", async () => {
  await render(<Controlled initial={plain("first")} />)
  await expect.element(textbox()).toHaveTextContent("first")

  await userEvent.click(page.getByText("Load"))
  await expect.element(textbox()).toHaveTextContent("from server")

  await userEvent.click(page.getByText("Clear"))
  await expect.element(textbox()).toHaveTextContent("")
})

it("keeps edits when React hides the page and shows it again", async () => {
  const Activity = React.Activity
  const app = (mode: "visible" | "hidden") => (
    <Activity mode={mode}>
      <Editor aria-label="Comment">
        <EditorContent />
      </Editor>
    </Activity>
  )
  const screen = await render(app("visible"))
  await userEvent.click(textbox())
  await userEvent.keyboard("draft")
  await screen.rerender(app("hidden"))
  await new Promise((resolve) => setTimeout(resolve, 50))
  await screen.rerender(app("visible"))

  await expect.element(textbox()).toHaveTextContent("draft")
})

it("works with a field label", async () => {
  await render(
    <>
      <FieldLabel htmlFor="note">Note</FieldLabel>
      <Editor id="note" aria-invalid>
        <EditorContent />
      </Editor>
    </>,
  )
  const note = page.getByRole("textbox", { name: "Note" })
  await expect.element(note).toHaveAttribute("aria-invalid", "true")

  await userEvent.click(page.getByText("Note"))
  await expect.element(note).toHaveFocus()
})

it("stops at maxLength, keeps the part of a paste that fits, and counts", async () => {
  await render(<Controlled maxLength={8} />)
  await userEvent.click(textbox())
  await userEvent.keyboard("abcde")
  paste("12345")
  await userEvent.keyboard("x")

  await expect.element(textbox()).toHaveTextContent("abcde123")
  await expect.element(page.getByText("8/8")).toBeVisible()
})

it("keeps a saved text that is already too long, and lets it shrink", async () => {
  await render(<Controlled initial={plain("0123456789")} maxLength={5} />)
  await expect.element(page.getByText("10/5")).toBeVisible()
  await userEvent.click(textbox())
  await userEvent.keyboard("{End}x{Backspace}")

  await expect.element(textbox()).toHaveTextContent("012345678")
})

it("submits on Enter in a chat box, and on Ctrl+Enter elsewhere", async () => {
  const onSubmit = vi.fn()
  const screen = await render(<Controlled onSubmit={onSubmit} submitOnEnter />)
  await userEvent.click(textbox())
  await userEvent.keyboard("a{Shift>}{Enter}{/Shift}b{Enter}")
  expect(onSubmit).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ text: "a\nb" }))

  await screen.rerender(<Controlled onSubmit={onSubmit} />)
  await userEvent.keyboard("{Enter}c")
  expect(onSubmit).toHaveBeenCalledOnce()
  await userEvent.keyboard("{ControlOrMeta>}{Enter}{/ControlOrMeta}")
  expect(onSubmit).toHaveBeenLastCalledWith(expect.objectContaining({ text: "a\nb\nc" }))
})

it("submits with a form, as an empty string when there is nothing in it", async () => {
  const screen = await render(
    <form>
      <Editor aria-label="Comment" name="comment">
        <EditorContent />
      </Editor>
    </form>,
  )
  const sent = () => new FormData(screen.container.querySelector("form")!).get("comment")
  expect(sent()).toBe("")

  await userEvent.click(textbox())
  await userEvent.keyboard("hi")
  await expect.poll(() => JSON.parse(String(sent())).text).toBe("hi")
})

it("cannot be edited while disabled or read-only", async () => {
  const screen = await render(<Controlled initial={plain("x")} disabled />)
  await expect.element(textbox()).toHaveAttribute("contenteditable", "false")
  await screen.rerender(<Controlled initial={plain("x")} readOnly />)
  await expect.element(textbox()).toHaveAttribute("aria-readonly", "true")
  await screen.rerender(<Controlled initial={plain("x")} />)
  await expect.element(textbox()).toHaveAttribute("contenteditable", "true")
})

it("gives custom controls the commands of its features", async () => {
  function Bold() {
    const { editor, commands } = useEditorContext()
    return <button onClick={() => editor && commands.toggleBold?.run(editor)}>Bold</button>
  }
  await render(
    <Editor aria-label="Comment" profile="comment" defaultValue={plain("x")}>
      <Bold />
      <EditorContent />
    </Editor>,
  )
  await userEvent.click(textbox())
  await userEvent.keyboard("{ControlOrMeta>}a{/ControlOrMeta}")
  await userEvent.click(page.getByText("Bold"))

  await expect.poll(() => textbox().element().querySelector("strong")?.textContent).toBe("x")
})

it("refuses a feature that saves more than the profile allows", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {})
  await expect(
    render(<Editor profile="plain" features={(defaults) => [...defaults, { name: "table", saves: { nodes: ["table"] }, extensions: () => [] }]} />),
  ).rejects.toThrow('The "table" feature saves table, which the plain profile does not allow.')
  error.mockRestore()
})
