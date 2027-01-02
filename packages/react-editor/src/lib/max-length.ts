import type { RichText } from "@shadalaya/rich-text"
import { Extension, type Editor } from "@tiptap/core"
import { Slice, type Node } from "@tiptap/pm/model"
import { Plugin } from "@tiptap/pm/state"

/**
 * Stops text from growing past a limit, like `maxLength` on a textarea. Tiptap's
 * own CharacterCount is not used because it cuts a saved document that is
 * already too long, and counts a mention as one character.
 */
export function maxLengthExtension(options: {
  limit: () => number | undefined
  /** The value this document would save, whose `text` is what counts. */
  save: (doc: Node, editor: Editor) => RichText
}) {
  return Extension.create({
    name: "maxLength",
    addProseMirrorPlugins() {
      const length = (doc: Node) => options.save(doc, this.editor).text.length

      return [
        new Plugin({
          filterTransaction(transaction, state) {
            const limit = options.limit()
            if (limit === undefined || !transaction.docChanged) return true
            // The app may set any value. Only edits are limited.
            if (transaction.getMeta("preventUpdate")) return true
            const next = length(transaction.doc)
            return next <= limit || next <= length(state.doc)
          },
          props: {
            // Keeps the part of a paste that fits, instead of refusing all of it.
            transformPasted(slice, view) {
              const limit = options.limit()
              if (limit === undefined) return slice
              const fits = (size: number) => {
                const part = Slice.maxOpen(slice.content.cut(0, size))
                return length(view.state.tr.replaceSelection(part).doc) <= limit
              }
              if (fits(slice.content.size)) return slice

              let low = 0
              let high = slice.content.size
              while (low < high) {
                const middle = Math.ceil((low + high) / 2)
                if (fits(middle)) low = middle
                else high = middle - 1
              }
              return Slice.maxOpen(slice.content.cut(0, low))
            },
          },
        }),
      ]
    },
  })
}
