import { markSpec, markSpecs, nodeSpec, type AttributeSpec } from "./spec.js"
import type { RichTextMark, RichTextNode } from "./types.js"

const markOrder = Object.keys(markSpecs)

/**
 * The one way to write a document, so clients can compare and store the same
 * thing: no null or default attributes, no empty text, neighbouring text with
 * equal marks joined, marks in spec order, and keys in alphabetical order.
 *
 * Nodes and marks the spec does not know are returned untouched.
 */
export function normalizeDoc(doc: RichTextNode): RichTextNode {
  const normal = normalizeNode(doc)
  return normal.content ? normal : { ...normal, content: [{ type: "paragraph" }] }
}

function normalizeNode(node: RichTextNode): RichTextNode {
  const spec = nodeSpec(node.type)
  if (!spec) return node

  return compact({
    attrs: normalizeAttrs(node.attrs, spec.attrs),
    content: normalizeContent(node.content),
    marks: normalizeMarks(node.marks),
    text: node.text,
    type: node.type,
  })
}

function normalizeContent(content: readonly RichTextNode[] = []): RichTextNode[] {
  const result: RichTextNode[] = []
  for (const child of content) {
    if (child.type === "text" && !child.text) continue

    const node = normalizeNode(child)
    const previous = result.at(-1)
    if (node.type === "text" && previous?.type === "text" && sameMarks(previous, node)) {
      result[result.length - 1] = { ...previous, text: `${previous.text}${node.text}` }
    } else {
      result.push(node)
    }
  }
  return result
}

function sameMarks(a: RichTextNode, b: RichTextNode): boolean {
  return JSON.stringify(a.marks) === JSON.stringify(b.marks)
}

function normalizeMarks(marks: readonly RichTextMark[] = []): RichTextMark[] {
  const rank = (mark: RichTextMark) => {
    const index = markOrder.indexOf(mark.type)
    return index === -1 ? markOrder.length : index
  }
  return marks
    .filter((mark, i) => marks.findIndex((other) => other.type === mark.type) === i)
    .map((mark) => {
      const spec = markSpec(mark.type)
      if (!spec) return mark
      return compact({ attrs: normalizeAttrs(mark.attrs, spec.attrs), type: mark.type })
    })
    .sort((a, b) => rank(a) - rank(b))
}

function normalizeAttrs(
  attrs: Record<string, unknown> = {},
  specs: Readonly<Record<string, AttributeSpec>> = {},
): Record<string, unknown> {
  const isDefault = (name: string, value: unknown) =>
    Object.hasOwn(specs, name) && specs[name]?.default === value

  return Object.fromEntries(
    Object.entries(attrs)
      .filter(([name, value]) => value != null && !isDefault(name, value))
      .sort(([a], [b]) => (a < b ? -1 : 1)),
  )
}

/** Drops missing values, empty arrays and empty objects. */
function compact<T extends object>(value: T): T {
  return Object.fromEntries(
    Object.entries(value).filter(
      ([, entry]) =>
        entry !== undefined && (typeof entry !== "object" || Object.keys(entry).length > 0),
    ),
  ) as T
}
