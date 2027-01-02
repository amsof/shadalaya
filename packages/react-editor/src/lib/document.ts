import {
  allowsChild,
  createRichText,
  markSpec,
  nodeSpec,
  profiles,
  type Profile,
  type RichText,
  type RichTextMark,
  type RichTextNode,
} from "@shadalaya/rich-text"
import type { JSONContent } from "@tiptap/core"
import type { Schema } from "@tiptap/pm/model"

/*
 * Converts between the saved format and Tiptap. Tiptap opens a document with one
 * node it does not know as an empty page, and saving that would erase it. So
 * whatever this editor cannot show exactly is carried in a placeholder:
 *
 *   unsupportedBlock, unsupportedInline   the whole saved node, in `node`
 *   unsupportedMark                       the saved marks, in `marks`
 *   extra, on any node or mark            the saved attributes it lacks
 */

/** Loads a saved document into an editor with this schema. */
export function toTiptap(doc: RichTextNode, schema: Schema): JSONContent {
  return loadNode(doc, schema) ?? { type: "doc", content: [{ type: "paragraph" }] }
}

/** Undefined when the node cannot be shown here exactly, so its parent must carry it. */
function loadNode(node: RichTextNode, schema: Schema): JSONContent | undefined {
  const spec = nodeSpec(node.type)
  const type = schema.nodes[node.type]
  if (!spec || !type) return undefined

  const attrs = loadAttrs(node.attrs, Object.keys(spec.attrs ?? {}), type.spec.attrs)
  if (node.type === "text") {
    if (attrs || !node.text) return undefined
    return { type: "text", text: node.text, ...loadMarks(node.marks, schema) }
  }

  const rule = spec.content ?? { of: [] }
  const content: JSONContent[] = []
  for (const [i, child] of (node.content ?? []).entries()) {
    // Empty text means nothing, and ProseMirror refuses it.
    if (child.type === "text" && !child.text) continue

    const fits = !nodeSpec(child.type) || allowsChild(rule, child.type)
    const loaded =
      (fits && !(rule.plain && child.marks?.length) && loadNode(child, schema)) || carry(child, rule.of)
    if (!loaded || (i === 0 && rule.first && loaded.type !== rule.first)) return undefined
    content.push(loaded)
  }
  if (rule.required && !content.length) return undefined
  if (node.type === "doc" && !content.length) content.push({ type: "paragraph" })

  return {
    type: node.type,
    ...(attrs && { attrs }),
    ...(content.length && { content }),
    ...loadMarks(node.marks, schema),
  }
}

/** A list or a table has no place for a placeholder, so it is carried whole by what contains it. */
function carry(node: RichTextNode, allowed: readonly string[]): JSONContent | undefined {
  if (allowed.includes("block")) return { type: "unsupportedBlock", attrs: { node } }
  if (allowed.includes("inline")) return { type: "unsupportedInline", attrs: { node } }
  return undefined
}

function loadAttrs(
  attrs: Record<string, unknown> = {},
  specified: readonly string[],
  supported: object = {},
): Record<string, unknown> | undefined {
  const known: Record<string, unknown> = {}
  const extra: Record<string, unknown> = {}
  for (const [name, value] of Object.entries(attrs)) {
    if (value == null) continue
    const target = specified.includes(name) && Object.hasOwn(supported, name) ? known : extra
    target[name] = value
  }
  if (Object.keys(extra).length) known.extra = extra
  return Object.keys(known).length ? known : undefined
}

function loadMarks(marks: RichTextMark[] = [], schema: Schema): Pick<JSONContent, "marks"> {
  const loaded: RichTextMark[] = []
  const unsupported: RichTextMark[] = []
  for (const mark of marks) {
    const spec = markSpec(mark.type)
    const type = schema.marks[mark.type]
    if (!spec || !type) {
      unsupported.push(mark)
      continue
    }
    const attrs = loadAttrs(mark.attrs, Object.keys(spec.attrs ?? {}), type.spec.attrs)
    loaded.push({ type: mark.type, ...(attrs && { attrs }) })
  }
  if (unsupported.length) loaded.push({ type: "unsupportedMark", attrs: { marks: unsupported } })
  return loaded.length ? { marks: loaded } : {}
}

/** The value to save. `loaded` is the profile of the value the editor was opened with. */
export function fromTiptap(doc: JSONContent, profile: Profile, loaded: Profile = profile): RichText {
  // A table opened in a comment editor is kept, so the field still needs the larger profile.
  const widest = Math.max(profiles.indexOf(profile), profiles.indexOf(loaded))
  return createRichText(saveNode(doc), profiles[widest] ?? profile)
}

function saveNode(node: JSONContent): RichTextNode {
  if (node.type === "unsupportedBlock" || node.type === "unsupportedInline") {
    return node.attrs?.node as RichTextNode
  }
  const type = node.type ?? ""
  return {
    type,
    attrs: saveAttrs(node.attrs, Object.keys(nodeSpec(type)?.attrs ?? {})),
    content: node.content?.map(saveNode),
    marks: node.marks?.flatMap(saveMark),
    text: node.text,
  }
}

function saveMark({ type, attrs }: NonNullable<JSONContent["marks"]>[number]): RichTextMark[] {
  if (type === "unsupportedMark") return attrs?.marks as RichTextMark[]
  return [{ type, attrs: saveAttrs(attrs, Object.keys(markSpec(type)?.attrs ?? {})) }]
}

/** Tiptap adds attributes of its own, such as a link's `target`. Those are not saved. */
function saveAttrs(
  attrs: Record<string, unknown> = {},
  specified: readonly string[],
): Record<string, unknown> {
  return {
    ...(attrs.extra as Record<string, unknown> | null),
    ...Object.fromEntries(Object.entries(attrs).filter(([name]) => specified.includes(name))),
  }
}
