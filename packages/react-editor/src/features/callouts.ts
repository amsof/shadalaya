import { nodeSpecs } from "@shadalaya/rich-text"
import { Node } from "@tiptap/core"
import { CircleCheckIcon, InfoIcon, MessageSquareIcon, OctagonAlertIcon, TriangleAlertIcon } from "lucide-react"
import { defineEditorFeature, type EditorCommand } from "../lib/feature.js"

const defaultTone = nodeSpecs.callout.attrs.tone.default

const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "block+",
  defining: true,
  addAttributes: () => ({
    tone: {
      default: defaultTone,
      parseHTML: (element) => element.getAttribute("data-callout") || defaultTone,
      renderHTML: ({ tone }) => ({ "data-callout": tone }),
    },
  }),
  parseHTML: () => [{ tag: "div[data-callout]" }],
  renderHTML: ({ HTMLAttributes }) => ["div", { role: "note", ...HTMLAttributes }, 0],
})

const callout = (tone: string, label: string, icon: EditorCommand["icon"], slash: string) =>
  ({
    label,
    icon,
    slash: `callout ${slash}`,
    run: (editor) => {
      const chain = editor.chain().focus()
      if (editor.isActive("callout")) chain.updateAttributes("callout", { tone }).run()
      else chain.wrapIn("callout", { tone }).run()
    },
    isActive: (editor) => editor.isActive("callout", { tone }),
    isEnabled: (editor) => editor.isActive("callout") || editor.can().wrapIn("callout"),
  }) satisfies EditorCommand

/** A box that stands out, in one of four tones. Each platform picks the colors. */
export const callouts = defineEditorFeature({
  name: "callouts",
  saves: { nodes: ["callout"] },
  extensions: () => [Callout],
  commands: {
    removeCallout: {
      label: "No callout",
      icon: MessageSquareIcon,
      run: (editor) => editor.chain().focus().lift("callout").run(),
      isEnabled: (editor) => editor.isActive("callout"),
    },
    calloutInfo: callout("info", "Info callout", InfoIcon, "note"),
    calloutSuccess: callout("success", "Success callout", CircleCheckIcon, "tip done"),
    calloutWarning: callout("warning", "Warning callout", TriangleAlertIcon, "caution"),
    calloutDanger: callout("danger", "Danger callout", OctagonAlertIcon, "error alert"),
  },
})
