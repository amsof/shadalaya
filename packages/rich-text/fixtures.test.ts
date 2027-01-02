import { describe, expect, it } from "vitest"
import { fixtures } from "./fixtures.js"
import { createRichText, markSpecs, nodeSpecs, parseRichText, type RichTextNode } from "./src/index.js"

describe.each(fixtures)("%s", (_, fixture) => {
  it("is valid and already in normal form, with the expected plain text", () => {
    expect(parseRichText(fixture)).toMatchObject({ ok: true, value: fixture })
    // Key order is part of normal form, and `toEqual` ignores it.
    expect(JSON.stringify(createRichText(fixture.doc, fixture.profile).doc)).toBe(
      JSON.stringify(fixture.doc),
    )
  })
})

it("the samples use every node and mark in the spec", () => {
  const used = new Set<string>()
  const visit = (node: RichTextNode) => {
    used.add(node.type)
    node.marks?.forEach((mark) => used.add(mark.type))
    node.content?.forEach(visit)
  }
  fixtures.forEach(([, { doc }]) => visit(doc))

  expect([...used]).toEqual(
    expect.arrayContaining([...Object.keys(nodeSpecs), ...Object.keys(markSpecs)]),
  )
})
