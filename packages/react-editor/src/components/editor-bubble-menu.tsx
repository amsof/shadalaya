"use client"

import { Popover, PopoverContent } from "@shadalaya/react/popover"
import { posToDOMRect, type Editor } from "@tiptap/core"
import { useEditorState } from "@tiptap/react"
import * as React from "react"
import { useEditorContext } from "../hooks/use-editor-context.js"
import { withRef } from "../utils/with-ref.js"
import { EditorToolbar } from "./editor-toolbar.js"

/** A small toolbar above the selected text. */
const EditorBubbleMenu = /*#__PURE__*/ withRef(function EditorBubbleMenu({
  children,
  ...props
}: React.ComponentProps<typeof EditorToolbar>) {
  const { editor, editable } = useEditorContext()
  if (!editor || !editable) return null
  return (
    <BubbleMenu editor={editor} {...props}>
      {children}
    </BubbleMenu>
  )
})

const BubbleMenu = /*#__PURE__*/ withRef(function BubbleMenu({
  editor,
  ...props
}: React.ComponentProps<typeof EditorToolbar> & { editor: Editor }) {
  const popup = React.useRef<HTMLDivElement>(null)
  const selection = useEditorState({
    editor,
    selector: ({ editor }) => {
      const { from, to } = editor.state.selection
      const text = editor.state.doc.textBetween(from, to, " ", " ")
      return text.trim() ? { from, to } : null
    },
  })
  const focused = useFocus(editor, popup)
  const selecting = usePointerDown(editor)
  const [dismissed, setDismissed] = React.useState(false)
  React.useEffect(() => setDismissed(false), [selection?.from, selection?.to])

  const open = Boolean(selection && focused && !selecting && !dismissed)
  return (
    <Popover open={open} onOpenChange={(open) => !open && setDismissed(true)}>
      <PopoverContent
        ref={popup}
        role="presentation"
        side="top"
        anchor={
          selection && {
            getBoundingClientRect: () => posToDOMRect(editor.view, selection.from, selection.to),
          }
        }
        initialFocus={false}
        finalFocus={false}
        className="w-auto p-0"
      >
        <EditorToolbar className="flex-nowrap border-0" {...props} />
      </PopoverContent>
    </Popover>
  )
})

/** Whether focus is in the text or in the menu. */
function useFocus(editor: Editor, popup: React.RefObject<HTMLElement | null>): boolean {
  const [focused, setFocused] = React.useState(editor.isFocused)
  React.useEffect(() => {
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

/** True while text is being selected with a pointer, when a menu would be in the way. */
function usePointerDown(editor: Editor): boolean {
  const [down, setDown] = React.useState(false)
  React.useEffect(() => {
    const textbox = editor.view.dom
    const onDown = () => setDown(true)
    const onUp = () => setDown(false)
    textbox.addEventListener("pointerdown", onDown)
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", onUp)
    return () => {
      textbox.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
    }
  }, [editor])
  return down
}

export { EditorBubbleMenu }
