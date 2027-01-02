"use client"

import type { RichText } from "@shadalaya/rich-text"
import type { Editor } from "@tiptap/core"
import * as React from "react"
import type { EditorCommand } from "../lib/feature.js"
import type { UploadFile } from "../lib/uploads.js"
import type { AnyMention } from "../mention.js"

export type EditorContextValue = {
  /** The Tiptap editor, for anything custom. Null on the server and in the first render. */
  editor: Editor | null
  /** Every command of the editor's features, by name. */
  commands: Readonly<Record<string, EditorCommand>>
  mentions: readonly AnyMention[]
  /** Turns an image's file id into a URL. */
  fileUrl: ((fileId: string) => string) | undefined
  uploadFile: UploadFile | undefined
  /** What the editor would save now. */
  getValue: () => RichText
  maxLength: number | undefined
  size: "default" | "touch"
  /** False while the editor is disabled or read-only. */
  editable: boolean
}

export const EditorContext = /*#__PURE__*/ React.createContext<EditorContextValue | null>(null)

/** Use inside `Editor`, for example to build a toolbar button of your own. */
export function useEditorContext(): EditorContextValue {
  const context = React.useContext(EditorContext)
  if (!context) throw new Error("useEditorContext must be used inside an Editor.")
  return context
}
