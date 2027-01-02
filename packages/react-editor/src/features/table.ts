import type { Editor } from "@tiptap/core"
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table"
import { isInTable } from "@tiptap/pm/tables"
import {
  BetweenHorizontalEndIcon,
  BetweenHorizontalStartIcon,
  BetweenVerticalEndIcon,
  BetweenVerticalStartIcon,
  PanelTopIcon,
  TableIcon,
  Trash2Icon,
  type LucideIcon,
} from "lucide-react"
import { defineEditorFeature, type EditorCommand } from "../lib/feature.js"

/** What a cell saves. Tiptap would also show a pasted width and alignment, which are then lost. */
const savedAttributes = ({ colspan, rowspan, colwidth }: Record<string, object>) => ({
  colspan,
  rowspan,
  // Inserting a column reads it.
  colwidth: { ...colwidth, parseHTML: () => null },
})
const Cell = TableCell.extend({
  addAttributes() {
    return savedAttributes(this.parent?.() as Record<string, object>)
  },
})
const Header = TableHeader.extend({
  addAttributes() {
    return savedAttributes(this.parent?.() as Record<string, object>)
  },
})
// The format has no row without cells.
const Row = TableRow.extend({ content: "(tableCell | tableHeader)+" })

const inTable = (editor: Editor) => isInTable(editor.state)

const edit = (
  label: string,
  icon: LucideIcon,
  command: "addRowBefore" | "addRowAfter" | "addColumnBefore" | "addColumnAfter" | "toggleHeaderRow" | "deleteRow" | "deleteColumn" | "deleteTable",
) =>
  ({
    label,
    icon,
    run: (editor) => editor.chain().focus()[command]().run(),
    isEnabled: inTable,
  }) satisfies EditorCommand

/** Merging cells is not offered, because few people find it and every platform has to draw it. */
export const table = defineEditorFeature({
  name: "table",
  saves: { nodes: ["table", "tableRow", "tableHeader", "tableCell"] },
  // Its own view is for columns that can be resized. Widths are not saved.
  extensions: () => [Table.configure({ View: null, renderWrapper: true }), Row, Header, Cell],
  commands: {
    insertTable: {
      label: "Table",
      icon: TableIcon,
      slash: "grid rows columns",
      run: (editor) =>
        editor
          .chain()
          .focus()
          .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
          .command(({ tr, state }) => {
            // At the end of the document there would be no way to type below it.
            const after = tr.selection.$from.after(1)
            if (after === tr.doc.content.size) tr.insert(after, state.schema.nodes.paragraph!.create())
            return true
          })
          .run(),
      isEnabled: (editor) => !inTable(editor) && !editor.isActive("codeBlock"),
    },
    addRowBefore: edit("Add row above", BetweenHorizontalStartIcon, "addRowBefore"),
    addRowAfter: edit("Add row below", BetweenHorizontalEndIcon, "addRowAfter"),
    addColumnBefore: edit("Add column before", BetweenVerticalStartIcon, "addColumnBefore"),
    addColumnAfter: edit("Add column after", BetweenVerticalEndIcon, "addColumnAfter"),
    toggleHeaderRow: edit("Header row", PanelTopIcon, "toggleHeaderRow"),
    deleteRow: edit("Delete row", Trash2Icon, "deleteRow"),
    deleteColumn: edit("Delete column", Trash2Icon, "deleteColumn"),
    deleteTable: edit("Delete table", Trash2Icon, "deleteTable"),
  },
})
