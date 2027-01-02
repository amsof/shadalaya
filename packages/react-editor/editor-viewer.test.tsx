import type { RichText, RichTextNode } from "@shadalaya/rich-text"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { fixtures } from "../rich-text/fixtures.js"
import { defineMention, Editor, EditorContent, EditorViewer, type MentionValue } from "./src/index.js"

const field = (...content: RichTextNode[]): RichText => ({
  v: 1,
  profile: "document",
  text: "",
  doc: { type: "doc", content },
})
const show = (...content: RichTextNode[]) =>
  renderToStaticMarkup(<EditorViewer value={field(...content)} className="" />).replace(/^<div[^>]*>|<\/div>$/g, "")

describe("EditorViewer", () => {
  it.each(fixtures)("shows every word of %s", (name, fixture) => {
    const html = renderToStaticMarkup(<EditorViewer value={fixture} />)
    const shown = html.replace(/<[^>]+>/g, " ").replace(/&lt;/g, "<")

    // This one is inside a block the viewer does not know.
    const words = fixture.text.split(/\s+/).filter((word) => name !== "future.json" || word !== "Pizza")
    for (const word of words) expect(shown).toContain(word.replace(/[,#@]/g, ""))
  })

  it("nests styles and aligns blocks", () => {
    const marks = [{ type: "link", attrs: { href: "https://a.b" } }, { type: "bold" }]
    expect(show({ type: "heading", attrs: { level: 2, textAlign: "center" }, content: [{ type: "text", text: "x", marks }] })).toBe(
      '<h2 style="text-align:center"><a href="https://a.b" target="_blank" rel="noopener noreferrer nofollow"><strong>x</strong></a></h2>',
    )
  })

  it("does not link to a script, even in a value that was never validated", () => {
    const marks = [{ type: "link", attrs: { href: "javascript:alert(1)" } }]
    expect(show({ type: "paragraph", content: [{ type: "text", text: "x", marks }] })).toBe("<p>x</p>")
  })

  it("asks the app for image URLs, and otherwise shows the description", () => {
    const image = { type: "image", attrs: { fileId: "f_1", alt: "Gate" } }
    expect(renderToStaticMarkup(<EditorViewer value={field(image)} fileUrl={(id) => `/files/${id}`} />)).toContain('src="/files/f_1"')
    expect(show(image)).toContain("Gate")
  })

  it("draws mentions as the app defines them, and others by their name", () => {
    const people = defineMention({
      kind: "user",
      trigger: "@",
      items: [] as MentionValue[],
      renderMention: ({ id, label }) => <a href={`/people/${id}`}>{label}</a>,
    })
    const mention = (kind: string) => ({ type: "mention", attrs: { kind, id: "1", label: "Ada" } })
    const value = field({ type: "paragraph", content: [mention("user"), mention("tag")] })
    const html = renderToStaticMarkup(<EditorViewer value={value} mentions={[people]} />)

    expect(html).toContain('<a href="/people/1">Ada</a>')
    expect(html).toContain("#Ada")
  })

  it("marks what it does not know", () => {
    expect(show({ type: "poll" }, { type: "paragraph", content: [{ type: "emoji" }] })).toBe(
      '<div data-unsupported-block="">Unsupported content</div><p><span data-unsupported-inline="">Unsupported content</span></p>',
    )
  })
})

it("the editor renders its content on the server", () => {
  const value = field({ type: "paragraph", content: [{ type: "text", text: "Hello" }] })
  const html = renderToStaticMarkup(
    <Editor defaultValue={value}>
      <EditorContent />
    </Editor>,
  )
  expect(html).toContain("<p>Hello</p>")
})
