import { TextAlign } from "@tiptap/extension-text-align"
import { AlignCenterIcon, AlignJustifyIcon, AlignLeftIcon, AlignRightIcon } from "lucide-react"
import { defineEditorFeature, type EditorCommand } from "../lib/feature.js"

const align = (value: string, label: string, icon: EditorCommand["icon"], key: string) =>
  ({
    label,
    icon,
    shortcut: `Mod-Shift-${key}`,
    run: (editor) => editor.chain().focus().setTextAlign(value).run(),
    isActive: (editor) => editor.isActive({ textAlign: value }),
    isEnabled: (editor) => editor.can().setTextAlign(value),
  }) satisfies EditorCommand

export const textAlign = defineEditorFeature({
  name: "textAlign",
  extensions: () => [TextAlign.configure({ types: ["heading", "paragraph"] })],
  commands: {
    alignLeft: align("left", "Align left", AlignLeftIcon, "L"),
    alignCenter: align("center", "Align center", AlignCenterIcon, "E"),
    alignRight: align("right", "Align right", AlignRightIcon, "R"),
    justify: align("justify", "Justify", AlignJustifyIcon, "J"),
  },
})
