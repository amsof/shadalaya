"use client"

import { useEditorState } from "@tiptap/react"
import type { EditorCommand } from "../lib/feature.js"
import { useEditorContext } from "./use-editor-context.js"

/** One command of the editor's features, with its state at the cursor. For a control of your own. */
export function useEditorCommand(name: string): {
  command: EditorCommand
  isActive: boolean
  isEnabled: boolean
  run: () => void
} {
  const { editor, commands, editable } = useEditorContext()
  const command = commands[name]
  if (!command) {
    throw new Error(`This editor has no "${name}" command. Add the feature that defines it to \`features\`.`)
  }

  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      isActive: editor ? (command.isActive?.(editor) ?? false) : false,
      isEnabled: editor ? (command.isEnabled?.(editor) ?? true) : false,
    }),
  })
  return {
    command,
    isActive: state?.isActive ?? false,
    isEnabled: editable && (state?.isEnabled ?? false),
    run: () => {
      if (editor && editable) command.run(editor)
    },
  }
}
