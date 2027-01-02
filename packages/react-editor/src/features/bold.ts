import { Bold } from "@tiptap/extension-bold"
import { BoldIcon } from "lucide-react"
import { defineEditorFeature } from "../lib/feature.js"

export const bold = defineEditorFeature({
  name: "bold",
  saves: { marks: ["bold"] },
  extensions: () => [Bold],
  commands: {
    toggleBold: {
      label: "Bold",
      icon: BoldIcon,
      shortcut: "Mod-B",
      run: (editor) => editor.chain().focus().toggleBold().run(),
      isActive: (editor) => editor.isActive("bold"),
      isEnabled: (editor) => editor.can().toggleBold(),
    },
  },
})
