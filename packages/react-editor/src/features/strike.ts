import { Strike } from "@tiptap/extension-strike"
import { StrikethroughIcon } from "lucide-react"
import { defineEditorFeature } from "../lib/feature.js"

export const strike = defineEditorFeature({
  name: "strike",
  saves: { marks: ["strike"] },
  extensions: () => [Strike],
  commands: {
    toggleStrike: {
      label: "Strikethrough",
      icon: StrikethroughIcon,
      shortcut: "Mod-Shift-S",
      run: (editor) => editor.chain().focus().toggleStrike().run(),
      isActive: (editor) => editor.isActive("strike"),
      isEnabled: (editor) => editor.can().toggleStrike(),
    },
  },
})
