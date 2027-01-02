import { Blockquote } from "@tiptap/extension-blockquote"
import { CodeBlock } from "@tiptap/extension-code-block"
import { HorizontalRule } from "@tiptap/extension-horizontal-rule"
import { MinusIcon, SquareCodeIcon, TextQuoteIcon } from "lucide-react"
import { defineEditorFeature } from "../lib/feature.js"

export const blockquote = defineEditorFeature({
  name: "blockquote",
  saves: { nodes: ["blockquote"] },
  extensions: () => [Blockquote],
  commands: {
    toggleBlockquote: {
      label: "Quote",
      icon: TextQuoteIcon,
      shortcut: "Mod-Shift-B",
      slash: "blockquote",
      run: (editor) => editor.chain().focus().toggleBlockquote().run(),
      isActive: (editor) => editor.isActive("blockquote"),
      isEnabled: (editor) => editor.can().toggleBlockquote(),
    },
  },
})

export const codeBlock = defineEditorFeature({
  name: "codeBlock",
  saves: { nodes: ["codeBlock"] },
  extensions: () => [CodeBlock],
  commands: {
    toggleCodeBlock: {
      label: "Code block",
      icon: SquareCodeIcon,
      shortcut: "Mod-Alt-C",
      slash: "pre",
      run: (editor) => editor.chain().focus().toggleCodeBlock().run(),
      isActive: (editor) => editor.isActive("codeBlock"),
      isEnabled: (editor) => editor.can().toggleCodeBlock(),
    },
  },
})

export const horizontalRule = defineEditorFeature({
  name: "horizontalRule",
  saves: { nodes: ["horizontalRule"] },
  extensions: () => [HorizontalRule],
  commands: {
    insertHorizontalRule: {
      label: "Divider",
      icon: MinusIcon,
      slash: "line separator hr",
      run: (editor) => editor.chain().focus().setHorizontalRule().run(),
      isEnabled: (editor) => editor.can().setHorizontalRule(),
    },
  },
})
