"use client"

import { Button } from "@shadalaya/react/button"
import { Input } from "@shadalaya/react/input"
import { Popover, PopoverContent } from "@shadalaya/react/popover"
import { Node } from "@tiptap/core"
import { NodeSelection } from "@tiptap/pm/state"
import { NodeViewWrapper, ReactNodeViewRenderer, useEditorState, type NodeViewProps } from "@tiptap/react"
import { Trash2Icon } from "lucide-react"
import * as React from "react"
import { useEditorContext } from "../hooks/use-editor-context.js"
import { useEditorFocus } from "../hooks/use-editor-focus.js"
import { withRef } from "../utils/with-ref.js"
import { uploadImages, uploadsPlugin, type UploadFile } from "./uploads.js"

declare module "@tiptap/core" {
  interface EditorEvents {
    /** Asks for image files to insert at the cursor. */
    pickImage: void
    /** Moves focus to the description of the selected image. */
    editImage: void
  }
  interface Storage {
    image: { uploadFile?: UploadFile }
  }
}

const number = (name: string) => ({
  default: null,
  parseHTML: (element: HTMLElement) => {
    const value = Number(element.getAttribute(name))
    return Number.isInteger(value) && value > 0 ? value : null
  },
})

const ImageView = /*#__PURE__*/ withRef(function ImageView({ node }: NodeViewProps) {
  const { fileUrl } = useEditorContext()
  const { fileId, alt, width, height } = node.attrs
  return (
    <NodeViewWrapper data-drag-handle="">
      {fileUrl ? (
        <img src={fileUrl(String(fileId))} alt={alt ?? ""} width={width ?? undefined} height={height ?? undefined} />
      ) : (
        <div data-unsupported-block="">{alt || "Image"}</div>
      )}
    </NodeViewWrapper>
  )
})

/** Holds a file id, never an address: addresses expire, and each platform has its own. */
export const ImageNode = Node.create<object, { uploadFile?: UploadFile }>({
  name: "image",
  group: "block",
  atom: true,
  draggable: true,
  addStorage: () => ({}),
  addAttributes: () => ({
    fileId: {
      default: null,
      parseHTML: (element) => element.getAttribute("data-file-id"),
      renderHTML: ({ fileId }) => ({ "data-file-id": fileId }),
    },
    alt: { default: null, parseHTML: (element) => element.getAttribute("alt") || null },
    width: number("width"),
    height: number("height"),
  }),
  // An image from another page has no file id. It would vanish with that page.
  parseHTML: () => [{ tag: "img[data-file-id]" }],
  renderHTML: ({ HTMLAttributes }) => ["img", HTMLAttributes],
  addNodeView: () => ReactNodeViewRenderer(ImageView),
  addProseMirrorPlugins() {
    return [uploadsPlugin(this.editor, () => this.storage.uploadFile)]
  },
  addKeyboardShortcuts: () => ({
    Enter: ({ editor }) => {
      if (!selectedImage(editor.state.selection)) return false
      editor.emit("editImage")
      return true
    },
  }),
})

const selectedImage = (selection: unknown) =>
  selection instanceof NodeSelection && selection.node.type.name === "image" ? selection : undefined

/** The file picker, and the description of the selected image. */
export const ImageOverlay = /*#__PURE__*/ withRef(function ImageOverlay() {
  const { editor, editable, size, uploadFile } = useEditorContext()
  const picker = React.useRef<HTMLInputElement>(null)
  const popup = React.useRef<HTMLDivElement>(null)
  const description = React.useRef<HTMLInputElement>(null)
  const [dismissed, setDismissed] = React.useState(false)
  const selected = useEditorState({
    editor,
    selector: ({ editor }) => {
      const selection = editor && selectedImage(editor.state.selection)
      return selection ? { pos: selection.from, alt: String(selection.node.attrs.alt ?? "") } : null
    },
  })

  React.useEffect(() => {
    if (!editor) return
    editor.storage.image.uploadFile = uploadFile
    // Buttons ask again whether an image can be inserted.
    editor.view.dispatch(editor.state.tr)
  }, [editor, uploadFile])

  React.useEffect(() => {
    if (!editor) return
    const pick = () => picker.current?.click()
    const edit = () => {
      setDismissed(false)
      // The popover may be about to open.
      requestAnimationFrame(() => description.current?.focus())
    }
    editor.on("pickImage", pick)
    editor.on("editImage", edit)
    return () => {
      editor.off("pickImage", pick)
      editor.off("editImage", edit)
    }
  }, [editor])

  const focused = useEditorFocus(editor, popup)
  const pos = selected?.pos
  React.useEffect(() => setDismissed(false), [pos])
  if (!editor) return null

  return (
    <>
      <input
        ref={picker}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(event) => {
          const files = [...(event.target.files ?? [])]
          // The same file can then be picked again.
          event.target.value = ""
          uploadImages(editor, files, () => editor.storage.image.uploadFile)
          editor.commands.focus()
        }}
      />
      <Popover
        open={selected !== null && editable && focused && !dismissed}
        onOpenChange={(open, { event }) => {
          // A press on the image is outside the popover, but asks for it.
          if (open || (event.type !== "keydown" && editor.view.dom.contains(event.target as Element))) return
          setDismissed(true)
          if (document.activeElement === description.current) editor.commands.focus()
        }}
      >
        <PopoverContent
          ref={popup}
          aria-label="Image"
          anchor={() => (pos === undefined ? null : (editor.view.nodeDOM(pos) as Element | null))}
          initialFocus={false}
          finalFocus={false}
          className="w-80 flex-row gap-1"
        >
          <Input
            ref={description}
            size={size}
            aria-label="Image description"
            placeholder="Describe the image"
            value={selected?.alt ?? ""}
            onChange={(event) => {
              if (pos === undefined) return
              editor.view.dispatch(editor.state.tr.setNodeAttribute(pos, "alt", event.target.value || null))
            }}
            onKeyDown={(event) => {
              // Not a form: React would also submit one that the editor is in.
              if (event.key !== "Enter" || event.nativeEvent.isComposing) return
              event.preventDefault()
              setDismissed(true)
              editor.commands.focus()
            }}
          />
          <Button
            size={size === "touch" ? "icon-touch" : "icon"}
            variant="ghost"
            aria-label="Remove image"
            onClick={() => editor.chain().focus().deleteSelection().run()}
          >
            <Trash2Icon />
          </Button>
        </PopoverContent>
      </Popover>
    </>
  )
})
