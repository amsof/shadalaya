import { Heading } from "@tiptap/extension-heading"
import { Heading1Icon, Heading2Icon, Heading3Icon, PilcrowIcon } from "lucide-react"
import { defineEditorFeature, type EditorCommand } from "../lib/feature.js"

const level = (level: 1 | 2 | 3, icon: EditorCommand["icon"]) =>
  ({
    label: `Heading ${level}`,
    icon,
    shortcut: `Mod-Alt-${level}`,
    slash: `h${level} title`,
    run: (editor) => editor.chain().focus().setHeading({ level }).run(),
    isActive: (editor) => editor.isActive("heading", { level }),
    isEnabled: (editor) => editor.can().setHeading({ level }),
  }) satisfies EditorCommand

/** Offers three levels. All six of the format are kept and shown. */
export const heading = defineEditorFeature({
  name: "heading",
  saves: { nodes: ["heading"] },
  extensions: () => [Heading],
  commands: {
    setParagraph: {
      label: "Text",
      icon: PilcrowIcon,
      shortcut: "Mod-Alt-0",
      slash: "paragraph",
      run: (editor) => editor.chain().focus().setParagraph().run(),
      isActive: (editor) => editor.isActive("paragraph"),
    },
    setHeading1: level(1, Heading1Icon),
    setHeading2: level(2, Heading2Icon),
    setHeading3: level(3, Heading3Icon),
  },
})
