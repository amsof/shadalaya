import { Extension, type Editor } from "@tiptap/core"
import { Fragment } from "@tiptap/pm/model"
import { Selection } from "@tiptap/pm/state"
import { ArrowDownIcon, ArrowUpIcon, CopyIcon, Trash2Icon } from "lucide-react"
import { BlockHandle } from "../lib/block-handle.js"
import { defineEditorFeature } from "../lib/feature.js"

/** The top-level blocks that the selection touches. */
function selectedBlocks({ state: { doc, selection } }: Editor) {
  const { $from, $to } = selection
  const from = $from.depth ? $from.before(1) : selection.from
  const to = $to.depth ? $to.after(1) : selection.to
  return { from, to, before: doc.resolve(from).nodeBefore, after: doc.resolve(to).nodeAfter }
}

/** Moving the neighbor to the other side leaves the cursor and the blocks themselves alone. */
function move(editor: Editor, direction: "up" | "down"): boolean {
  const { from, to, before, after } = selectedBlocks(editor)
  const neighbor = direction === "up" ? before : after
  if (!neighbor) return false
  const { state, view } = editor
  const { tr } = state
  const shift = direction === "up" ? -neighbor.nodeSize : neighbor.nodeSize
  const selection = state.selection.toJSON()

  if (direction === "up") tr.insert(to, neighbor).delete(from - neighbor.nodeSize, from)
  else tr.delete(to, to + neighbor.nodeSize).insert(from, neighbor)
  for (const end of ["anchor", "head"]) if (end in selection) selection[end] += shift
  view.dispatch(tr.setSelection(Selection.fromJSON(tr.doc, selection)).scrollIntoView())
  return true
}

const BlockKeys = Extension.create({
  name: "blockActions",
  // The keys are used up at either end too, where the browser would select text.
  addKeyboardShortcuts: () => ({
    "Alt-Shift-ArrowUp": ({ editor }) => (move(editor, "up"), true),
    "Alt-Shift-ArrowDown": ({ editor }) => (move(editor, "down"), true),
  }),
})

/** Moves, copies and deletes whole blocks: by a handle beside the block, or by keyboard. */
export const blockActions = defineEditorFeature({
  name: "blockActions",
  extensions: () => [BlockKeys],
  commands: {
    moveBlockUp: {
      label: "Move up",
      icon: ArrowUpIcon,
      shortcut: "Alt-Shift-↑",
      run: (editor) => void (move(editor, "up"), editor.commands.focus()),
      isEnabled: (editor) => selectedBlocks(editor).before !== null,
    },
    moveBlockDown: {
      label: "Move down",
      icon: ArrowDownIcon,
      shortcut: "Alt-Shift-↓",
      run: (editor) => void (move(editor, "down"), editor.commands.focus()),
      isEnabled: (editor) => selectedBlocks(editor).after !== null,
    },
    duplicateBlock: {
      label: "Duplicate",
      icon: CopyIcon,
      run: (editor) => {
        const { from, to } = selectedBlocks(editor)
        const copy: Fragment = editor.state.doc.slice(from, to).content
        editor.view.dispatch(editor.state.tr.insert(to, copy))
        editor.commands.focus()
      },
    },
    deleteBlock: {
      label: "Delete",
      icon: Trash2Icon,
      run: (editor) => {
        const { from, to } = selectedBlocks(editor)
        editor.chain().deleteRange({ from, to }).focus().run()
      },
    },
  },
  Overlay: BlockHandle,
})
