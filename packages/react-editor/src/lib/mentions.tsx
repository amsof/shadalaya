"use client"

import type { Mention } from "@shadalaya/rich-text"
import { mentionText } from "@shadalaya/rich-text"
import { Node, type Editor, type Range } from "@tiptap/core"
import { NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react"
import { useEditorContext } from "../hooks/use-editor-context.js"
import { renderMention, type AnyMention, type MentionValue } from "../mention.js"
import { withRef } from "../utils/with-ref.js"
import type { SuggestionOption, SuggestionSource } from "./suggestion-menu.js"

/** More than anyone scrolls through. Typing narrows the list. */
const maxOptions = 50

const attribute = (name: string) => ({
  default: null,
  parseHTML: (element: HTMLElement) => element.getAttribute(`data-${name}`),
  renderHTML: (attrs: Record<string, unknown>) => ({ [`data-${name}`]: attrs[name] }),
})

const MentionView = /*#__PURE__*/ withRef(function MentionView({ node }: NodeViewProps) {
  const { mentions } = useEditorContext()
  const mention = node.attrs as Mention
  return (
    <NodeViewWrapper as="span" data-slot="editor-mention" data-kind={mention.kind}>
      {renderMention(mention, mentions)}
    </NodeViewWrapper>
  )
})

/** In every editor, so that a mention is shown even where nobody can add one. */
export const MentionNode = Node.create({
  name: "mention",
  group: "inline",
  inline: true,
  atom: true,
  selectable: false,
  addAttributes: () => ({
    kind: attribute("kind"),
    id: attribute("id"),
    label: attribute("label"),
  }),
  parseHTML: () => [{ tag: 'span[data-type="mention"][data-kind][data-id][data-label]' }],
  renderHTML: ({ node, HTMLAttributes }) => [
    "span",
    { "data-type": "mention", ...HTMLAttributes },
    mentionText(node.attrs as Mention),
  ],
  renderText: ({ node }) => mentionText(node.attrs as Mention),
  addNodeView: () => ReactNodeViewRenderer(MentionView, { as: "span" }),
  addKeyboardShortcuts() {
    return {
      // Browsers disagree on deleting a chip, so do it here, in one press.
      Backspace: ({ editor }) => {
        const { empty, $from } = editor.state.selection
        const before = $from.nodeBefore
        if (!empty || before?.type !== this.type) return false
        return editor.commands.deleteRange({ from: $from.pos - before.nodeSize, to: $from.pos })
      },
    }
  },
})

/** Ignores case and accents, so `jose` finds José. */
const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

export function mentionSource(definition: AnyMention): SuggestionSource {
  const { kind, trigger, items, toMention, renderItem, onCreate } = definition

  const option = (item: unknown): SuggestionOption => {
    const mention = toMention(item)
    return {
      key: mention.id,
      content: renderItem?.(item) ?? <span className="truncate">{mention.label}</span>,
      select: (editor, range) => insertMention(editor, range, kind, mention),
    }
  }

  return {
    name: kind,
    trigger,
    label: kind,
    debounce: typeof items === "function" ? (definition.debounce ?? 150) : 0,
    async search(query, signal) {
      const found =
        typeof items === "function"
          ? await items({ query, signal })
          : items.filter((item) => fold(toMention(item).label).includes(fold(query))).slice(0, maxOptions)

      const options = found.map(option)
      const label = query.trim()
      if (onCreate && label && !found.some((item) => fold(toMention(item).label) === fold(label))) {
        options.push({
          key: "create",
          content: <span className="truncate">{`Create ${trigger}${label}`}</span>,
          async select(editor, range) {
            const created = await onCreate(label)
            // Saving takes time. Insert it only if the person is still waiting for it.
            if (!signal.aborted) insertMention(editor, range, kind, created)
          },
        })
      }
      return options
    },
  }
}

function insertMention(editor: Editor, range: Range, kind: string, { id, label }: MentionValue) {
  const after = editor.state.doc.resolve(range.to).nodeAfter?.text
  editor
    .chain()
    .focus()
    .insertContentAt(range, [
      { type: "mention", attrs: { kind, id, label } },
      ...(after?.startsWith(" ") ? [] : [{ type: "text", text: " " }]),
    ])
    .run()
}
