import { mentionText, type Mention } from "@shadalaya/rich-text"
import type * as React from "react"

export type MentionValue = Pick<Mention, "id" | "label">

export type MentionSearch = {
  /** What was typed after the trigger. */
  query: string
  /** Aborted when the answer is no longer needed. Pass it to `fetch`. */
  signal: AbortSignal
}

type MentionBase<Item> = {
  /** What is mentioned. Saved with every mention, for example `user` or `tag`. */
  kind: string
  /** The character that opens the menu, for example `@`. */
  trigger: string
  /** A list, which is filtered by label, or a search. */
  items: readonly Item[] | ((search: MentionSearch) => readonly Item[] | Promise<readonly Item[]>)
  /** How long to wait for more typing before a search. Defaults to 150 ms. */
  debounce?: number
  /** A row in the menu. Defaults to the label. */
  renderItem?: (item: Item) => React.ReactNode
  /** The mention in the text, in editors and the viewer. Defaults to the trigger and the label. */
  renderMention?: (mention: Mention) => React.ReactNode
  /** Offers to create what was typed when nothing has that label. Returns what was saved. */
  onCreate?: (label: string) => MentionValue | Promise<MentionValue>
}

export type MentionDefinition<Item = unknown> = MentionBase<Item> & {
  /** What to save for an item. Not needed when items have an `id` and a `label`. */
  toMention: (item: Item) => MentionValue
}

/** A definition of any item type, as the editors take them. */
export type AnyMention = MentionDefinition<any>

/** Describes one thing people can mention. Pass it to an editor and to `EditorViewer`. */
// In this order, a missing `toMention` rules out the first before the item type is settled. The
// other way around, or with a condition instead, an inline search loses its item type.
export function defineMention<Item>(definition: MentionDefinition<Item>): MentionDefinition<Item>
export function defineMention<Item extends MentionValue>(
  definition: MentionBase<Item> & { toMention?: undefined },
): MentionDefinition<Item>
export function defineMention<Item>(
  definition: MentionBase<Item> & { toMention?: (item: Item) => MentionValue },
): MentionDefinition<Item> {
  const toMention = (item: Item) => {
    const { id, label } = item as MentionValue
    return { id, label }
  }
  return { ...definition, toMention: definition.toMention ?? toMention }
}

export function renderMention(mention: Mention, definitions: readonly AnyMention[]): React.ReactNode {
  const definition = definitions.find(({ kind }) => kind === mention.kind)
  if (definition?.renderMention) return definition.renderMention(mention)
  return definition ? `${definition.trigger}${mention.label}` : mentionText(mention)
}
