"use client"

import { type Profile } from "@shadalaya/rich-text"
import { cn } from "@shadalaya/react/utils/cn"
import { EditorContent as TiptapContent, useEditorState } from "@tiptap/react"
import * as React from "react"
import { defaultFeatures } from "../features/defaults.js"
import { useEditorContext } from "../hooks/use-editor-context.js"
import { EditorRoot, type EditorRootProps } from "../lib/editor-root.js"
import type { EditorFeature } from "../lib/feature.js"
import { withRef } from "../utils/with-ref.js"
import { EditorViewer } from "./editor-viewer.js"

export type EditorProps = Omit<EditorRootProps, "profile" | "features"> & {
  /** What this field may hold. Defaults to `document`. Read once, when the editor mounts. */
  profile?: Profile
  /**
   * What the editor can do. Defaults to everything its profile allows. A list
   * replaces that, and a function can add to it. Read once, when the editor mounts.
   */
  features?:
    | readonly EditorFeature[]
    | ((defaults: readonly EditorFeature[]) => readonly EditorFeature[])
}

const Editor = /*#__PURE__*/ withRef(function Editor({
  profile = "document",
  features,
  ...props
}: EditorProps) {
  const defaults = defaultFeatures[profile]
  return (
    <EditorRoot
      profile={profile}
      features={typeof features === "function" ? features(defaults) : (features ?? defaults)}
      {...props}
    />
  )
})

const EditorContent = /*#__PURE__*/ withRef(function EditorContent({
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children">) {
  const { editor, getValue } = useEditorContext()
  const classes = cn("min-h-16 flex-1 cursor-text px-2.5 py-2 group-data-[size=touch]/editor:px-3 group-data-disabled/editor:cursor-not-allowed", className)

  if (!editor) {
    // Until the editor exists, as on the server, show what it will show.
    return (
      <div data-slot="editor-content" className={classes} {...props}>
        <EditorViewer value={getValue()} />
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

export { Editor, EditorCharacterCount, EditorContent, EditorFooter }
