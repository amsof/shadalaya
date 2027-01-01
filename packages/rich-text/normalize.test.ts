import { expect, it } from "vitest"
import { normalizeDoc } from "./src/index.js"

it("gives every client's version of a document the same form", () => {
  const bold = { type: "bold" }
  const italic = { type: "italic", attrs: {} }

  expect(
    normalizeDoc({
      type: "doc",
      content: [
        {
          type: "paragraph",
          attrs: { textAlign: null, indent: null },
          content: [
            { type: "text", text: "a", marks: [italic, bold] },
            { type: "text", text: "" },
            { type: "text", text: "b", marks: [bold, italic, bold] },
            { type: "text", text: "c", marks: [] },
          ],
        },
        { type: "orderedList", attrs: { start: 1, type: null }, content: [] },
        { type: "paragraph", attrs: { textAlign: "left" }, content: [] },
      ],
    }),
  ).toEqual({
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [
          { type: "text", text: "ab", marks: [{ type: "bold" }, { type: "italic" }] },
          { type: "text", text: "c" },
        ],
      },
      { type: "orderedList" },
      { type: "paragraph" },
    ],
  })
})

it("gives an empty document one paragraph", () => {
  expect(normalizeDoc({ type: "doc" })).toEqual({ type: "doc", content: [{ type: "paragraph" }] })
})

it("returns unknown nodes and marks exactly as they came", () => {
  const poll = { type: "poll", attrs: { closes: null, options: [] }, content: [] }
  const glow = { type: "glow", attrs: { size: null } }
  const text = { type: "text", text: "x", marks: [glow] }

  expect(
    normalizeDoc({ type: "doc", content: [poll, { type: "paragraph", content: [text] }] }),
  ).toStrictEqual({ type: "doc", content: [poll, { type: "paragraph", content: [text] }] })
})
