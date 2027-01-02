import { createRichText, parseRichText, type RichText, type RichTextNode } from "@shadalaya/rich-text"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import {
  CommentEditor,
  Editor,
  EditorAlignSelect,
  EditorBlockquote,
  EditorCodeBlock,
  EditorContent,
  EditorHeadingSelect,
  EditorHighlight,
  EditorHorizontalRule,
  EditorRedo,
  EditorToolbar,
  EditorUndo,
  type CommentEditorProps,
} from "./src/index.js"

const textbox = () => page.getByRole("textbox", { name: "Comment" })
const button = (name: string) => page.getByRole("button", { name, exact: true })
const text = (value: string, ...marks: { type: string; attrs?: object }[]) => ({
  type: "text",
  text: value,
  ...(marks.length && { marks }),
})
const p = (...content: object[]) => ({ type: "paragraph", content }) as RichTextNode
const saved = vi.fn<(value: RichText) => void>()
const blocks = () => saved.mock.lastCall?.[0].doc.content

function Comment(props: CommentEditorProps) {
  return (
    <CommentEditor
      aria-label="Comment"
      defaultValue={createRichText({ type: "doc", content: [p(text("hello"))] }, "comment")}
      onValueChange={saved}
      {...props}
    />
  )
}

async function selectAll() {
  await userEvent.click(textbox())
  await userEvent.keyboard("{ControlOrMeta>}a{/ControlOrMeta}")
}

function paste(html: string) {
  const clipboardData = new DataTransfer()
  clipboardData.setData("text/html", html)
  textbox().element().dispatchEvent(new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }))
}

beforeEach(() => saved.mockClear())

describe("CommentEditor", () => {
  const item = (type: string) => [{ type, content: [p(text("hello"))] }]
  const results: [string, object[]][] = [
    ["Bold", [p(text("hello", { type: "bold" }))]],
    ["Italic", [p(text("hello", { type: "italic" }))]],
    ["Underline", [p(text("hello", { type: "underline" }))]],
    ["Strikethrough", [p(text("hello", { type: "strike" }))]],
    ["Code", [p(text("hello", { type: "code" }))]],
    ["Bulleted list", [{ type: "bulletList", content: item("listItem") }]],
    ["Numbered list", [{ type: "orderedList", content: item("listItem") }]],
    ["Checklist", [{ type: "taskList", content: item("taskItem") }]],
  ]

  it.each(results)("%s works by mouse, and turns off again", async (name, expected) => {
    await render(<Comment />)
    await selectAll()
    await userEvent.click(button(name))
    expect(blocks()).toEqual(expected)
    expect(parseRichText(saved.mock.lastCall![0], { profile: "comment", strict: true }).ok).toBe(true)
    await expect.element(button(name)).toHaveAttribute("aria-pressed", "true")
    await expect.element(textbox()).toHaveFocus()

    await userEvent.click(button(name))
    expect(blocks()).toEqual([p(text("hello"))])
  })

  it("has every button in one tab stop, reached and used by keyboard", async () => {
    await render(<Comment />)
    await selectAll()
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}")
    await expect.element(button("Bold")).toHaveFocus()

    for (const [name] of [...results.slice(1, 5), ["Link"], ...results.slice(5)]) {
      await userEvent.keyboard("{ArrowRight}")
      await expect.element(button(String(name))).toHaveFocus()
    }
    await userEvent.keyboard("{Enter}")
    expect(blocks()?.[0]?.type).toBe("taskList")
  })

  it("adds, changes and removes a link", async () => {
    await render(<Comment />)
    await selectAll()
    await userEvent.keyboard("{ControlOrMeta>}k{/ControlOrMeta}")
    const address = page.getByRole("textbox", { name: "Link address" })
    await expect.element(address).toHaveFocus()

    await userEvent.keyboard("javascript:alert(1){Enter}")
    await expect.element(address).toHaveAttribute("aria-invalid", "true")
    await userEvent.fill(address, "example.com")
    await userEvent.keyboard("{Enter}")
    expect(blocks()).toEqual([p(text("hello", { type: "link", attrs: { href: "https://example.com" } }))])
    await expect.element(textbox()).toHaveFocus()

    // From anywhere inside the link, without selecting it.
    await userEvent.keyboard("{ArrowLeft}")
    await userEvent.click(button("Link"))
    await expect.element(address).toHaveValue("https://example.com")
    await userEvent.click(button("Remove link"))
    expect(blocks()).toEqual([p(text("hello"))])
  })

  it("keeps the shortcuts it uses from the app around it", async () => {
    const app = vi.fn((event: KeyboardEvent) => event.key)
    window.addEventListener("keydown", app)
    try {
      await render(<Comment />)
      await selectAll()
      app.mockClear()
      await userEvent.keyboard("{ControlOrMeta>}b{/ControlOrMeta}{ControlOrMeta>}j{/ControlOrMeta}")
      expect(blocks()).toEqual([p(text("hello", { type: "bold" }))])
      const keys = app.mock.results.map(({ value }) => value)
      expect(keys).not.toContain("b")
      expect(keys).toContain("j")
    } finally {
      window.removeEventListener("keydown", app)
    }
  })

  it("inserts the address itself when nothing is selected", async () => {
    await render(<Comment defaultValue={null} />)
    await userEvent.click(textbox())
    await userEvent.click(button("Link"))
    await userEvent.fill(page.getByRole("textbox", { name: "Link address" }), "a@example.com")
    await userEvent.click(button("Save link"))

    expect(blocks()).toEqual([p(text("a@example.com", { type: "link", attrs: { href: "mailto:a@example.com" } }))])
  })

  it("links an address as it is typed", async () => {
    await render(<Comment defaultValue={null} />)
    await userEvent.click(textbox())
    await userEvent.keyboard("see example.com ok")
    expect(blocks()).toEqual([
      p(text("see "), text("example.com", { type: "link", attrs: { href: "https://example.com" } }), text(" ok")),
    ])
  })

  it("keeps only what the format allows from a paste", async () => {
    await render(<Comment defaultValue={null} />)
    await userEvent.click(textbox())
    paste(
      '<h1 style="color:red">Title</h1><p><a href="https://a.b" title="t" class="x">ok</a> <a href="/local">local</a> <a href="javascript:alert(1)">bad</a></p><table><tr><td>cell</td></tr></table>',
    )
    expect(blocks()).toEqual([
      p(text("Title")),
      p(text("ok", { type: "link", attrs: { href: "https://a.b" } }), text(" local bad")),
      p(text("cell")),
    ])
    expect(parseRichText(saved.mock.lastCall![0], { profile: "comment", strict: true }).ok).toBe(true)
  })

  it("checks off a task", async () => {
    await render(<Comment />)
    await selectAll()
    await userEvent.click(button("Checklist"))
    await userEvent.click(page.getByRole("checkbox"))
    expect(blocks()?.[0]?.content?.[0]?.attrs).toEqual({ checked: true })
  })

  it("can show its toolbar above the selection instead", async () => {
    await render(<Comment toolbar="selection" />)
    await userEvent.click(textbox())
    await expect.element(page.getByRole("toolbar")).not.toBeInTheDocument()
    await selectAll()
    await expect.element(page.getByRole("toolbar")).toBeVisible()

    await userEvent.click(button("Bold"))
    expect(blocks()).toEqual([p(text("hello", { type: "bold" }))])

    await userEvent.click(button("Link"))
    await userEvent.fill(page.getByRole("textbox", { name: "Link address" }), "example.com")
    await userEvent.keyboard("{Enter}")
    expect(blocks()?.[0]?.content?.[0]?.marks?.[0]?.type).toBe("link")
  })

  it("disables its buttons with the editor", async () => {
    await render(<Comment disabled />)
    await expect.element(button("Bold")).toHaveAttribute("aria-disabled", "true")
  })
})

it("has the document controls too", async () => {
  await render(
    <Editor aria-label="Comment" onValueChange={saved}>
      <EditorToolbar>
        <EditorUndo />
        <EditorRedo />
        <EditorHeadingSelect />
        <EditorAlignSelect />
        <EditorHighlight />
        <EditorBlockquote />
        <EditorCodeBlock />
        <EditorHorizontalRule />
      </EditorToolbar>
      <EditorContent />
    </Editor>,
  )
  await userEvent.click(textbox())
  await userEvent.keyboard("Title")
  await userEvent.click(page.getByRole("button", { name: "Text style: Text" }))
  await userEvent.click(page.getByRole("menuitemradio", { name: "Heading 2" }))
  await expect.element(textbox()).toHaveFocus()
  await userEvent.click(page.getByRole("button", { name: "Alignment: Align left" }))
  await userEvent.click(page.getByRole("menuitemradio", { name: "Align center" }))
  await expect.element(textbox()).toHaveFocus()
  const heading = { type: "heading", attrs: { level: 2, textAlign: "center" }, content: [text("Title")] }
  expect(blocks()).toEqual([heading])

  await userEvent.keyboard("{End}{Enter}body")
  await userEvent.click(button("Quote"))
  expect(blocks()?.[1]?.type).toBe("blockquote")
  await userEvent.click(button("Undo"))
  expect(blocks()?.[1]?.type).toBe("paragraph")
  await userEvent.click(button("Redo"))
  expect(blocks()?.[1]?.type).toBe("blockquote")
  await userEvent.click(button("Quote"))

  await userEvent.click(button("Code block"))
  expect(blocks()?.[1]).toEqual({ type: "codeBlock", content: [text("body")] })
  await userEvent.click(button("Code block"))
  await userEvent.click(button("Divider"))
  expect(blocks()?.map((block) => block.type)).toContain("horizontalRule")

  await selectAll()
  await userEvent.click(button("Highlight"))
  expect(blocks()?.[0]?.content?.[0]?.marks).toEqual([{ type: "highlight", attrs: { color: "yellow" } }])
  expect(parseRichText(saved.mock.lastCall![0], { strict: true }).ok).toBe(true)
})
