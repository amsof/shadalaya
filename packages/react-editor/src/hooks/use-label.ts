"use client"

import type { Editor } from "@tiptap/core"
import * as React from "react"

/**
 * Makes `<label htmlFor>` work, as in a `Field`. Browsers link a label only to
 * native controls, so for an editable div it neither names nor focuses it.
 * Returns the id of the label, for `aria-labelledby`.
 */
export function useLabel(editor: Editor | null, id: string | undefined): string | undefined {
  const [labelId, setLabelId] = React.useState<string>()

  React.useEffect(() => {
    const label = id && document.querySelector<HTMLLabelElement>(`label[for="${CSS.escape(id)}"]`)
    if (!editor || !label) return

    label.id ||= `${id}-label`
    setLabelId(label.id)
    const focus = () => editor.commands.focus()
    label.addEventListener("click", focus)
    return () => {
      label.removeEventListener("click", focus)
      setLabelId(undefined)
    }
  }, [editor, id])

  return labelId
}
