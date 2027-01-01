import { Underline } from "@tiptap/extension-underline"
import { UnderlineIcon } from "lucide-react"
import { defineEditorFeature } from "../lib/feature.js"

export const underline = defineEditorFeature({
  name: "underline",
  saves: { marks: ["underline"] },
  extensions: () => [Underline],
  commands: {
    toggleUnderline: {
      label: "Underline",
      icon: UnderlineIcon,
      shortcut: "Mod-U",
      run: (editor) => editor.chain().focus().toggleUnderline().run(),
      isActive: (editor) => editor.isActive("underline"),
      isEnabled: (editor) => editor.can().toggleUnderline(),
    },
  },
})
