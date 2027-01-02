import { createRichText, parseRichText, type RichText, type RichTextNode } from "@shadalaya/rich-text"
import { beforeEach, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { defaultFeatures, defineEditorFeature, DocumentEditor, Editor, EditorContent } from "./src/index.js"

const textbox = () => page.getByRole("textbox", { name: "Page" })
const option = (name: string) => page.getByRole("option", { name })
const saved = vi.fn<(value: RichText) => void>()
const blocks = () => saved.mock.lastCall?.[0].doc.content
const text = (value: string) => ({ type: "text", text: value })
const p = (value: string): RichTextNode => ({ type: "paragraph", content: [text(value)] })

beforeEach(() => saved.mockClear())

function Page(props: { content?: RichTextNode[] }) {
  return (
    <DocumentEditor
      aria-label="Page"
      defaultValue={createRichText({ type: "doc", content: props.content ?? [] }, "document")}
      onValueChange={saved}
    />
  )
}

it("turns a line into another block from the slash menu", async () => {
  await render(<Page />)
  await userEvent.click(textbox())
  await userEvent.keyboard("/h2")
  await expect.element(option("Heading 2")).toBeVisible()
  await userEvent.keyboard("{Enter}Title{Enter}one /check")
  await userEvent.click(option("Checklist"))

  await expect.poll(blocks).toEqual([
    { type: "heading", attrs: { level: 2 }, content: [text("Title")] },
    { type: "taskList", content: [{ type: "taskItem", content: [p("one ")] }] },
  ])
})

it("lists the commands of other features, and only those that can run", async () => {
  const signature = defineEditorFeature({
    name: "signature",
    extensions: () => [],
    commands: {
      insertSignature: {
        label: "Signature",
        slash: "sign off",
        run: (editor) => editor.chain().focus().insertContent("Ada").run(),
      },
      hidden: { label: "Sign in secret", run: () => {} },
      disabled: { label: "Sign later", slash: "", run: () => {}, isEnabled: () => false },
    },
  })
  await render(
    <Editor aria-label="Page" features={[...defaultFeatures.document, signature]} onValueChange={saved}>
      <EditorContent />
    </Editor>,
  )
  await userEvent.click(textbox())
  await userEvent.keyboard("/sign")
  await expect.element(option("Signature")).toBeVisible()
  expect(page.getByRole("option").elements()).toHaveLength(1)
  await userEvent.keyboard("{Enter}")
  expect(blocks()).toEqual([p("Ada")])
})

it("does not open menus in code", async () => {
  await render(<Page content={[{ type: "codeBlock", content: [text("x")] }]} />)
  await userEvent.click(textbox())
  await userEvent.keyboard("{End} /h")
  expect(blocks()).toEqual([{ type: "codeBlock", content: [text("x /h")] }])
  await expect.element(page.getByRole("listbox")).not.toBeInTheDocument()
})

it("adds a callout, changes its tone, and removes it", async () => {
  await render(<Page content={[p("Mind the tide")]} />)
  await userEvent.click(textbox())
  await userEvent.click(page.getByRole("button", { name: "Callout: No callout" }))
  await userEvent.click(page.getByRole("menuitemradio", { name: "Info callout" }))
  expect(blocks()).toEqual([{ type: "callout", content: [p("Mind the tide")] }])

  await userEvent.click(page.getByRole("button", { name: "Callout: Info callout" }))
  await userEvent.click(page.getByRole("menuitemradio", { name: "Warning callout" }))
  expect(blocks()).toEqual([{ type: "callout", attrs: { tone: "warning" }, content: [p("Mind the tide")] }])
  expect(parseRichText(saved.mock.lastCall![0], { strict: true }).ok).toBe(true)

  await userEvent.click(page.getByRole("button", { name: "Callout: Warning callout" }))
  await userEvent.click(page.getByRole("menuitemradio", { name: "No callout" }))
  expect(blocks()).toEqual([p("Mind the tide")])
})

it("leaves a callout with Enter on an empty line", async () => {
  await render(<Page />)
  await userEvent.click(textbox())
  await userEvent.keyboard("/caution")
  await expect.element(option("Warning callout")).toBeVisible()
  await userEvent.keyboard("{Enter}Low bridge{Enter}{Enter}After")
  await expect.poll(blocks).toEqual([
    { type: "callout", attrs: { tone: "warning" }, content: [p("Low bridge")] },
    p("After"),
  ])
})
