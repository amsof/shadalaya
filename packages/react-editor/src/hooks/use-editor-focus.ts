"use client"

import type { Editor } from "@tiptap/core"
import * as React from "react"

/** Whether focus is in the text or in this popup, which opens next to it. */
export function useEditorFocus(editor: Editor | null, popup: React.RefObject<HTMLElement | null>): boolean {
  const [focused, setFocused] = React.useState(editor?.isFocused ?? false)
  React.useEffect(() => {
    if (!editor) return
    const onFocus = () => setFocused(true)
    const onBlur = ({ event }: { event: FocusEvent }) =>
      setFocused(popup.current?.contains(event.relatedTarget as Node | null) ?? false)
    editor.on("focus", onFocus)
    editor.on("blur", onBlur)
    return () => {
      editor.off("focus", onFocus)
      editor.off("blur", onBlur)
    }
  }, [editor, popup])
  return focused
}
