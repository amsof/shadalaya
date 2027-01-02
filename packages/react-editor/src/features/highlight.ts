import { markSpecs } from "@shadalaya/rich-text"
import { Highlight } from "@tiptap/extension-highlight"
import { HighlighterIcon } from "lucide-react"
import { defineEditorFeature } from "../lib/feature.js"

/** Saved by name, so that each platform picks its own light and dark shade. */
const highlightColors = markSpecs.highlight.attrs.color.values
const defaultColor = "yellow"

const NamedHighlight = Highlight.extend({
  addAttributes: () => ({
    color: {
      default: defaultColor,
      // Other apps' highlights carry any color. Those become the default one.
      parseHTML: (element: HTMLElement) => {
        const color = element.getAttribute("data-color") ?? ""
        return highlightColors.includes(color) ? color : defaultColor
      },
      renderHTML: ({ color }: Record<string, unknown>) => ({ "data-color": color }),
    },
  }),
})

export const highlight = defineEditorFeature({
  name: "highlight",
  saves: { marks: ["highlight"] },
  extensions: () => [NamedHighlight],
  commands: {
    toggleHighlight: {
      label: "Highlight",
      icon: HighlighterIcon,
      shortcut: "Mod-Shift-H",
      run: (editor) => editor.chain().focus().toggleHighlight().run(),
      isActive: (editor) => editor.isActive("highlight"),
      isEnabled: (editor) => editor.can().toggleHighlight(),
    },
  },
})
