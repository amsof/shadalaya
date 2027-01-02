"use client"

import { cn } from "@shadalaya/react/utils/cn"
import { EditorContent as TiptapContent, useEditorState } from "@tiptap/react"
import * as React from "react"
import { EditorViewer } from "../components/editor-viewer.js"
import { useEditorContext } from "../hooks/use-editor-context.js"
import { withRef } from "../utils/with-ref.js"

const EditorContent = /*#__PURE__*/ withRef(function EditorContent({
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children">) {
  const { editor, getValue, mentions, fileUrl } = useEditorContext()
  const classes = cn("min-h-16 flex-1 cursor-text px-2.5 py-2 group-data-[size=touch]/editor:px-3 group-data-disabled/editor:cursor-not-allowed", className)

  if (!editor) {
    // Until the editor exists, as on the server, show what it will show.
    return (
      <div data-slot="editor-content" className={classes} {...props}>
        <EditorViewer value={getValue()} mentions={mentions} fileUrl={fileUrl} />
      </div>
    )
  }
  return (
    <TiptapContent
      editor={editor}
      data-slot="editor-content"
      className={classes}
      onClick={(event) => {
        // The space below the text belongs to the field too.
        if (event.target === event.currentTarget) editor.commands.focus("end")
      }}
      {...props}
    />
  )
})

const EditorFooter = /*#__PURE__*/ withRef(function EditorFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="editor-footer"
      className={cn("flex items-center gap-2 px-2.5 pb-2 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
})

const EditorCharacterCount = /*#__PURE__*/ withRef(function EditorCharacterCount({
  className,
  ...props
}: React.ComponentProps<"span">) {
  const { editor, getValue, maxLength } = useEditorContext()
  const count = () => getValue().text.length
  const length = useEditorState({ editor, selector: count }) ?? count()
  return (
    <span
      data-slot="editor-character-count"
      data-over={(maxLength !== undefined && length > maxLength) || undefined}
      className={cn("ml-auto tabular-nums data-over:text-destructive", className)}
      {...props}
    >
      {maxLength === undefined ? length : `${length}/${maxLength}`}
    </span>
  )
})

export { EditorCharacterCount, EditorContent, EditorFooter }
