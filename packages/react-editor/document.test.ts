// @vitest-environment jsdom
import { Editor } from "@tiptap/core"
import { Document } from "@tiptap/extension-document"
import { HardBreak } from "@tiptap/extension-hard-break"
import { Paragraph } from "@tiptap/extension-paragraph"
import { Text } from "@tiptap/extension-text"
import type { RichText, RichTextNode } from "@shadalaya/rich-text"
import { afterEach, describe, expect, it } from "vitest"
import { fixtures } from "../rich-text/fixtures.js"
import { defaultFeatures } from "./src/features/index.js"
import { fromTiptap, toTiptap } from "./src/lib/document.js"
import { MentionNode } from "./src/lib/mentions.js"
import { unsupportedExtensions } from "./src/lib/unsupported.js"

// An editor left open keeps timers that outlive the test's DOM.
const opened: Editor[] = []
afterEach(() => opened.splice(0).forEach((editor) => editor.destroy()))

function open(value: Pick<RichText, "doc">, profile: RichText["profile"]) {
  const editor = new Editor({
    extensions: [
      Document, Paragraph, Text, HardBreak, MentionNode,
      ...unsupportedExtensions,
      ...defaultFeatures[profile].flatMap((feature) => feature.extensions()),
    ],
    onBeforeCreate: ({ editor }) => {
      editor.options.content = toTiptap(value.doc, editor.schema)
    },
  })
  opened.push(editor)
  editor.state.doc.check()
  return editor
}

const text = (value: string, ...marks: RichTextNode["marks"] & {}): RichTextNode => ({ type: "text", text: value, marks })
const p = (...content: RichTextNode[]): RichTextNode => ({ type: "paragraph", content })
const doc = (...content: RichTextNode[]): Pick<RichText, "doc"> => ({ doc: { type: "doc", content } })

describe.each(["plain", "comment", "document"] as const)("a %s editor", (profile) => {
  // Most samples hold things a smaller editor cannot show. It must still not lose them.
  it.each(fixtures)("saves %s unchanged, and after an edit", (_, fixture) => {
    const editor = open(fixture, profile)
    const saved = () => fromTiptap(editor.getJSON(), profile, fixture.profile)

    expect(saved().doc).toEqual(fixture.doc)

    editor.commands.insertContentAt(editor.state.doc.content.size, { type: "paragraph", content: [{ type: "text", text: "edited" }] })
    expect(saved().doc.content).toEqual([...(fixture.doc.content ?? []), { type: "paragraph", content: [{ type: "text", text: "edited" }] }])
  })

  it.each(fixtures)("does not lose anything in %s through the clipboard", (_, fixture) => {
    const copy = open({ doc: { type: "doc" } }, profile)
    copy.commands.setContent(open(fixture, profile).getHTML(), { parseOptions: { preserveWhitespace: "full" } })
    // Attributes this editor does not know are not copied.
    const without = (node: RichTextNode): RichTextNode =>
      JSON.parse(JSON.stringify(node, (key, value) => (key === "attrs" && value.indent ? undefined : value)))
    expect(fromTiptap(copy.getJSON(), profile).doc).toEqual(without(fixture.doc))
  })
})

describe("loading", () => {
  it("keeps the smallest profile that the content needs", () => {
    const table = fixtures.find(([name]) => name === "table.json")![1]
    expect(fromTiptap(open(table, "comment").getJSON(), "comment", table.profile).profile).toBe("document")
    expect(fromTiptap(open(doc(p()), "comment").getJSON(), "comment").profile).toBe("comment")
  })

  it("carries a list with an unknown item as a whole", () => {
    const list = { type: "bulletList", content: [{ type: "newItem", content: [p(text("x"))] }] }
    const editor = open(doc(p(text("a")), list), "comment")

    expect(editor.state.doc.child(1).type.name).toBe("unsupportedBlock")
    expect(fromTiptap(editor.getJSON(), "comment").doc.content?.[1]).toEqual(list)
  })

  it("opens a document that breaks the format's structure instead of an empty page", () => {
    const wrong = doc(p(text("a"), p(text("nested"))), text("loose"), p(text("b")))
    expect(open(wrong, "document").getText()).toContain("b")
  })

  it("combines code with other styles, as a mobile app may", () => {
    const value = doc(p(text("x", { type: "bold" }, { type: "code" })))
    expect(fromTiptap(open(value, "comment").getJSON(), "comment").doc).toEqual(value.doc)
  })
})

it("ignores pasted placeholders that carry something unsafe", () => {
  const editor = open(doc(p()), "comment")
  const node = p(text("x", { type: "link", attrs: { href: "javascript:alert(1)" } }))
  editor.commands.setContent(`<div data-unsupported-block='${JSON.stringify(node)}'>hi</div>`)

  expect(JSON.stringify(editor.getJSON())).not.toContain("javascript")
})
