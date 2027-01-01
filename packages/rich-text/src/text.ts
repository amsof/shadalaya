import { nodeSpec } from "./spec.js"
import type { RichText, RichTextNode } from "./types.js"

export type Mention = { kind: string; id: string; label: string }

const mentionPrefixes: Readonly<Record<string, string>> = { user: "@", tag: "#" }

/** How a mention reads in plain text: `@` for a user, `#` for a tag, else only its label. */
export function mentionText({ kind, label }: Pick<Mention, "kind" | "label">): string {
  return `${Object.hasOwn(mentionPrefixes, kind) ? mentionPrefixes[kind] : ""}${label}`
}

/**
 * One line per block of text. Table cells are separated by tabs, and an image
 * reads as its `alt`. Unknown nodes contribute the text inside them.
 */
export function toPlainText(value: Pick<RichText, "doc">): string {
  return lines(value.doc).join("\n").trim()
}

function lines(node: RichTextNode): string[] {
  const content = node.content ?? []
  switch (node.type) {
    case "tableRow":
      return [content.map((cell) => lines(cell).join(" ")).join("\t")]
    case "image":
      return typeof node.attrs?.alt === "string" ? [node.attrs.alt] : []
  }
  return holdsInline(node) ? [content.map(inlineText).join("")] : content.flatMap(lines)
}

/** An unknown node holds inline content when any of its children is known to be inline. */
function holdsInline(node: RichTextNode): boolean {
  const spec = nodeSpec(node.type)
  return spec
    ? spec.content !== undefined && ["inline", "text"].some((name) => spec.content?.of.includes(name))
    : (node.content ?? []).some((child) => nodeSpec(child.type)?.group === "inline")
}

function inlineText(node: RichTextNode): string {
  if (node.type === "hardBreak") return "\n"
  const mention = asMention(node)
  if (mention) return mentionText(mention)
  return node.text ?? (node.content ?? []).map(inlineText).join("")
}

function asMention({ type, attrs }: RichTextNode): Mention | undefined {
  if (type !== "mention") return undefined
  const { kind, id, label } = attrs ?? {}
  if (typeof kind !== "string" || typeof id !== "string" || typeof label !== "string") return undefined
  return { kind, id, label }
}

/** Everyone and everything mentioned, once each, in document order. */
export function getMentions(value: Pick<RichText, "doc">, kind?: string): Mention[] {
  const found = new Map<string, Mention>()
  const visit = (node: RichTextNode) => {
    const mention = asMention(node)
    if (mention && (kind === undefined || mention.kind === kind)) {
      const key = JSON.stringify([mention.kind, mention.id])
      if (!found.has(key)) found.set(key, mention)
    }
    node.content?.forEach(visit)
  }
  visit(value.doc)
  return [...found.values()]
}
