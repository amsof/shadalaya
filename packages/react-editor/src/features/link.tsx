import { Extension } from "@tiptap/core"
import { Link } from "@tiptap/extension-link"
import { Selection } from "@tiptap/extensions"
import { LinkIcon } from "lucide-react"
import { defineEditorFeature } from "../lib/feature.js"
import { isSafeHref, toHref } from "../lib/link-href.js"
import { LinkPopover } from "../lib/link-popover.js"

declare module "@tiptap/core" {
  interface EditorEvents {
    /** Asks the link popover to open for the selection. */
    editLink: void
  }
}

const SavedLink = Link.extend({
  // Only the address is saved, so there are no `target`, `rel`, `class` and `title` attributes.
  addAttributes: () => ({
    href: {
      default: null,
      parseHTML: (element: HTMLElement) => toHref(element.getAttribute("href") ?? ""),
    },
  }),
  parseHTML: () => [
    {
      tag: "a[href]",
      // A relative address means nothing outside the page it was copied from.
      getAttrs: (element) =>
        isSafeHref(element.getAttribute("href")?.toLowerCase()) ? null : false,
    },
  ],
}).configure({
  defaultProtocol: "https",
  openOnClick: false,
  isAllowedUri: (url) => toHref(url) !== undefined,
})

const LinkShortcut = Extension.create({
  name: "linkShortcut",
  addKeyboardShortcuts: () => ({
    "Mod-k": ({ editor }) => {
      editor.emit("editLink")
      return true
    },
  }),
})

export const link = defineEditorFeature({
  name: "link",
  saves: { marks: ["link"] },
  // `Selection` keeps the selected text visible while the address is typed.
  extensions: () => [SavedLink, LinkShortcut, Selection],
  commands: {
    editLink: {
      label: "Link",
      icon: LinkIcon,
      shortcut: "Mod-K",
      run: (editor) => editor.emit("editLink"),
      isActive: (editor) => editor.isActive("link"),
      isEnabled: (editor) => editor.can().setMark("link"),
    },
  },
  Overlay: LinkPopover,
})
