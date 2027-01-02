import { describe, expect, it } from "vitest"
import { createRichText, getMentions, isEmpty, toPlainText, type RichTextNode } from "./src/index.js"

const p = (...content: RichTextNode[]): RichTextNode => ({ type: "paragraph", content })
const text = (value: string): RichTextNode => ({ type: "text", text: value })
const mention = (kind: string, id: string, label: string): RichTextNode => ({
  type: "mention",
  attrs: { kind, id, label },
})
const doc = (...content: RichTextNode[]) => ({ doc: { type: "doc", content } })

describe("toPlainText", () => {
  it("keeps the text around an unknown inline item", () => {
    const emoji = { type: "emoji", attrs: { name: "wave" }, content: [text("👋")] }
    expect(toPlainText(doc(p(text("Hi "), emoji, text(" there"))))).toBe("Hi 👋 there")
  })

  it("marks users and tags, and leaves other kinds as their label", () => {
    const content = p(mention("user", "1", "Ada"), mention("tag", "2", "gate"), mention("ticket", "3", "T-3"))
    expect(toPlainText(doc(content))).toBe("@Ada#gateT-3")
  })
})

describe("getMentions", () => {
  const value = doc(
    p(mention("user", "1", "Ada"), mention("tag", "1", "gate")),
    { type: "poll", content: [p(mention("user", "2", "Grace"), mention("user", "1", "Ada"))] },
  )

  it("finds each one once, wherever it is", () => {
    expect(getMentions(value).map(({ label }) => label)).toEqual(["Ada", "gate", "Grace"])
  })

  it("can look for one kind", () => {
    expect(getMentions(value, "tag")).toEqual([{ kind: "tag", id: "1", label: "gate" }])
  })
})

describe("isEmpty", () => {
  it("is true for a field that was never filled in", () => {
    expect(isEmpty(null)).toBe(true)
    expect(isEmpty(undefined)).toBe(true)
  })

  it.each<[string, RichTextNode, boolean]>([
    ["an empty paragraph", p(), true],
    ["only spaces and line breaks", p(text("  "), { type: "hardBreak" }), true],
    ["an empty list", { type: "bulletList", content: [{ type: "listItem", content: [p()] }] }, true],
    ["a word", p(text("x")), false],
    ["a mention", p(mention("user", "1", "Ada")), false],
    ["an image", { type: "image", attrs: { fileId: "f_1" } }, false],
    ["an unknown block", { type: "poll" }, false],
  ])("%s", (_, node, expected) => {
    expect(isEmpty(createRichText({ type: "doc", content: [node] }, "document"))).toBe(expected)
  })
})
