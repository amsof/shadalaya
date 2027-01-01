import { Italic } from "@tiptap/extension-italic"
import { ItalicIcon } from "lucide-react"
import { defineEditorFeature } from "../lib/feature.js"

export const italic = defineEditorFeature({
  name: "italic",
  saves: { marks: ["italic"] },
  extensions: () => [Italic],
  commands: {
    toggleItalic: {
      label: "Italic",
      icon: ItalicIcon,
      shortcut: "Mod-I",
      run: (editor) => editor.chain().focus().toggleItalic().run(),
      isActive: (editor) => editor.isActive("italic"),
      isEnabled: (editor) => editor.can().toggleItalic(),
    },
  },
})
