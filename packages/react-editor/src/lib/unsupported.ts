import { parseRichText } from "@shadalaya/rich-text"
import { Extension, Mark, Node, type Attribute } from "@tiptap/core"
import { unsupportedLabel } from "./unsupported-label.js"



/** Kept as JSON in the HTML, so that cut and paste does not lose it. */
function json(attribute: string, isValid: (value: unknown) => boolean): Attribute {
  return {
    default: null,
    parseHTML: (element) => {
      const value = read(element.getAttribute(attribute))
      return isValid(value) ? value : null
    },
    rendered: false,
  }
}

function read(text: string | null): unknown {
  try {
    return JSON.parse(text ?? "")
  } catch {
    return undefined
  }
}

// Pasted HTML can come from anywhere, so what it carries is checked like any other input.
const isValidNode = (value: unknown): boolean =>
  parseRichText({
    v: 1,
    profile: "document",
    doc: { type: "doc", content: [{ type: "unknown", content: [value] }] },
  }).ok

const areValidMarks = (value: unknown): boolean =>
  Array.isArray(value) && isValidNode({ type: "text", text: "", marks: value })

function unsupportedNode(name: string, tag: "div" | "span", inline: boolean) {
  const attribute = `data-${inline ? "unsupported-inline" : "unsupported-block"}`
  return Node.create({
    name,
    group: inline ? "inline" : "block",
    inline,
    atom: true,
    addAttributes: () => ({ node: json(attribute, isValidNode) }),
    parseHTML: () => [
      {
        tag: `${tag}[${attribute}]`,
        getAttrs: (element) => (isValidNode(read(element.getAttribute(attribute))) ? null : false),
      },
    ],
    renderHTML: ({ node }) => [
      tag,
      { [attribute]: JSON.stringify(node.attrs.node) },
      unsupportedLabel,
    ],
  })
}

const UnsupportedMark = Mark.create({
  name: "unsupportedMark",
  inclusive: false,
  addAttributes: () => ({ marks: json("data-unsupported-mark", areValidMarks) }),
  parseHTML: () => [
    {
      tag: "span[data-unsupported-mark]",
      getAttrs: (element) =>
        areValidMarks(read(element.getAttribute("data-unsupported-mark"))) ? null : false,
    },
  ],
  renderHTML: ({ mark }) => [
    "span",
    { "data-unsupported-mark": JSON.stringify(mark.attrs.marks) },
    0,
  ],
})

const ExtraAttributes = Extension.create({
  name: "extraAttributes",
  addGlobalAttributes: () => [
    { types: "*", attributes: { extra: { default: null, rendered: false, keepOnSplit: false } } },
  ],
})

/** The placeholders `lib/document.ts` loads what this editor cannot show into. */
export const unsupportedExtensions = [
  unsupportedNode("unsupportedBlock", "div", false),
  unsupportedNode("unsupportedInline", "span", true),
  UnsupportedMark,
  ExtraAttributes,
]
