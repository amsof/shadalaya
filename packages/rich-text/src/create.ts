import { normalizeDoc } from "./normalize.js"
import type { Profile } from "./spec.js"
import { toPlainText } from "./text.js"
import type { RichText, RichTextNode } from "./types.js"

/**
 * Wraps a document for saving, in normal form and with its plain text. It does
 * not validate: use `parseRichText` on anything that comes from outside.
 */
export function createRichText(doc: RichTextNode, profile: Profile): RichText {
  const normal = normalizeDoc(doc)
  return { v: 1, profile, text: toPlainText({ doc: normal }), doc: normal }
}

/** True when there is nothing to read or look at, so a form can treat it as not filled in. So is `null`. */
export function isEmpty(value: Pick<RichText, "doc"> | null | undefined): boolean {
  const shows = (node: RichTextNode): boolean =>
    node.type === "text" ? Boolean(node.text?.trim()) : !blank.has(node.type) || (node.content ?? []).some(shows)
  return !value || !shows(value.doc)
}

/** Nodes that show nothing by themselves. Any other node, unknown ones included, counts as content. */
const blank = new Set([
  "doc", "paragraph", "heading", "hardBreak", "blockquote", "codeBlock",
  "bulletList", "orderedList", "listItem", "taskList", "taskItem",
])
