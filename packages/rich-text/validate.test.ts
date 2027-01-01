import { Ajv2020 } from "ajv/dist/2020.js"
import { describe, expect, it } from "vitest"
import { buildSchema } from "./json-schema.js"
import { maxDepth, parseRichText, type ParseOptions, type RichTextNode } from "./src/index.js"

const text = (value: string, ...marks: unknown[]) => ({ type: "text", text: value, marks })
const p = (...content: unknown[]) => ({ type: "paragraph", content })
const field = (...content: unknown[]) => ({
  v: 1,
  profile: "document",
  doc: { type: "doc", content },
})
const comment = (...content: unknown[]) => ({ ...field(...content), profile: "comment" })

const matchesSchema = new Ajv2020({ strict: false }).compile(buildSchema())

function issues(input: unknown, options?: ParseOptions) {
  const result = parseRichText(input, options)
  return result.ok ? [] : result.issues.map(({ path, message }) => `${path}: ${message}`)
}

describe("parseRichText", () => {
  // The JSON Schema is what servers in other languages use, so both must agree.
  it.each<[string, unknown, string]>([
    ["a string", "hello", ": Expected an object"],
    ["a newer version", { ...field(), v: 2 }, "v: Expected version 1"],
    ["a made-up profile", { ...field(), profile: "x" }, "profile: Expected one of plain, comment, document"],
    ["no document", { v: 1, profile: "plain" }, 'doc: Expected a node of type "doc"'],
    ["another root", { ...field(), doc: p() }, 'doc: Expected a node of type "doc"'],
    ["a node without a type", field({}), 'doc.content[0]: Expected an object with a "type"'],
    ["content that is not a list", field({ type: "paragraph", content: "x" }), "doc.content[0].content: Expected an array"],
    ["bad shapes inside an unknown node", field({ type: "poll", content: [1] }), 'doc.content[0].content[0]: Expected an object with a "type"'],
    ["text without text", field(p({ type: "text" })), "doc.content[0].content[0].text: Expected a string"],
    ["a block inside a paragraph", field(p(p())), 'doc.content[0].content[0]: "paragraph" is not allowed here'],
    ["text at the top level", field(text("x")), 'doc.content[0]: "text" is not allowed here'],
    ["an empty list", field({ type: "bulletList" }), "doc.content[0].content: Must not be empty"],
    [
      "a list item that starts with a heading",
      field({ type: "bulletList", content: [{ type: "listItem", content: [{ type: "heading", attrs: { level: 1 } }] }] }),
      'doc.content[0].content[0].content[0]: Expected a "paragraph" first',
    ],
    ["a missing attribute", field({ type: "heading" }), "doc.content[0].attrs.level: Required"],
    ["a number out of range", field({ type: "heading", attrs: { level: 7 } }), "doc.content[0].attrs.level: Must be 6 or less"],
    ["the wrong attribute type", field({ type: "heading", attrs: { level: "1" } }), "doc.content[0].attrs.level: Expected an integer"],
    [
      "a script link",
      field(p(text("x", { type: "link", attrs: { href: "javascript:alert(1)" } }))),
      "doc.content[0].content[0].marks[0].attrs.href: Must match ^(https?://|mailto:|tel:)",
    ],
    ["styled code", field({ type: "codeBlock", content: [text("x", { type: "bold" })] }), "doc.content[0].content[0].marks: Text here cannot be styled"],
    ["a heading in a comment", comment({ type: "heading", attrs: { level: 1 } }), 'doc.content[0]: "heading" is not allowed in the comment profile'],
    [
      "a highlight in a comment",
      comment(p(text("x", { type: "highlight", attrs: { color: "pink" } }))),
      'doc.content[0].content[0].marks[0]: "highlight" is not allowed in the comment profile',
    ],
  ])("rejects %s", (_, input, issue) => {
    expect(issues(input)).toContain(issue)
    expect(matchesSchema(input)).toBe(false)
  })

  it("keeps and reports content from a newer client", () => {
    const input = field(
      { type: "poll", attrs: { question: "Lunch?" }, content: [p(text("Pizza"))] },
      { ...p(text("new", { type: "glow" })), attrs: { indent: 2, textAlign: "start" } },
    )
    const result = parseRichText(input)

    expect(result).toMatchObject({
      ok: true,
      value: { text: "Pizza\nnew" },
      unknown: [
        { path: "doc.content[0]", message: 'Unknown node "poll"' },
        { path: "doc.content[1].attrs.indent", message: 'Unknown attribute "indent"' },
        { path: "doc.content[1].attrs.textAlign", message: 'Unknown value "start"' },
        { path: "doc.content[1].content[0].marks[0]", message: 'Unknown mark "glow"' },
      ],
    })
    expect(matchesSchema(input)).toBe(true)
    expect(issues(input, { strict: true })).toHaveLength(4)
  })

  it("does not mistake an inherited property name for a known one", () => {
    const input = field({ type: "constructor", attrs: {} }, { ...p(), attrs: { toString: 1 } })
    expect(parseRichText(input)).toMatchObject({ ok: true, unknown: [{}, {}] })
  })

  it("checks against the profile of the field, not the one the client claims", () => {
    const heading = { type: "heading", attrs: { level: 1 } }
    expect(issues(field(heading), { profile: "comment" })).toHaveLength(1)
    expect(parseRichText(field(p()), { profile: "comment" })).toMatchObject({
      value: { profile: "comment" },
    })
  })

  it("ignores the text it was sent", () => {
    expect(parseRichText({ ...field(p(text("real"))), text: "fake" })).toMatchObject({
      value: { text: "real" },
    })
  })

  it("refuses nesting that would be unsafe to walk", () => {
    let node: RichTextNode = { type: "poll" }
    for (let i = 0; i < 100_000; i++) node = { type: "poll", content: [node] }
    expect(issues(field(node))[0]).toMatch(`Nested more than ${maxDepth} levels deep`)
  })
})
