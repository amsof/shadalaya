import { Code } from "@tiptap/extension-code"
import { CodeIcon } from "lucide-react"
import { defineEditorFeature } from "../lib/feature.js"

export const code = defineEditorFeature({
  name: "code",
  saves: { marks: ["code"] },
  // By default code removes other styles, which would drop what a mobile app saved.
  extensions: () => [Code.extend({ excludes: "" })],
  commands: {
    toggleCode: {
      label: "Code",
      icon: CodeIcon,
      shortcut: "Mod-E",
      run: (editor) => editor.chain().focus().toggleCode().run(),
      isActive: (editor) => editor.isActive("code"),
      isEnabled: (editor) => editor.can().toggleCode(),
    },
  },
})
