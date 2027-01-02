"use client"

import { commentFeatures } from "../features/comment.js"
import { EditorContent } from "../lib/editor-parts.js"
import { EditorRoot, type EditorRootProps } from "../lib/editor-root.js"
import { withRef } from "../utils/with-ref.js"
import { EditorBubbleMenu } from "./editor-bubble-menu.js"
import {
  EditorBold,
  EditorBulletList,
  EditorCode,
  EditorItalic,
  EditorLink,
  EditorOrderedList,
  EditorStrike,
  EditorTaskList,
  EditorUnderline,
} from "./editor-controls.js"
import { EditorToolbar, EditorToolbarGroup, EditorToolbarSeparator } from "./editor-toolbar.js"

export type CommentEditorProps = Omit<EditorRootProps, "profile" | "features"> & {
  /** `top` is always visible. `selection` appears above selected text. */
  toolbar?: "top" | "selection"
}

/** A comment box with text styles, links, lists and mentions. Children go below the text. */
const CommentEditor = /*#__PURE__*/ withRef(function CommentEditor({
  toolbar = "top",
  children,
  ...props
}: CommentEditorProps) {
  const controls = (
    <>
      <EditorToolbarGroup>
        <EditorBold />
        <EditorItalic />
        <EditorUnderline />
        <EditorStrike />
        <EditorCode />
        <EditorLink />
      </EditorToolbarGroup>
      <EditorToolbarSeparator />
      <EditorToolbarGroup>
        <EditorBulletList />
        <EditorOrderedList />
        <EditorTaskList />
      </EditorToolbarGroup>
    </>
  )
  return (
    <EditorRoot profile="comment" features={commentFeatures} {...props}>
      {toolbar === "top" && <EditorToolbar>{controls}</EditorToolbar>}
      <EditorContent />
      {toolbar === "selection" && <EditorBubbleMenu>{controls}</EditorBubbleMenu>}
      {children}
    </EditorRoot>
  )
})

export { CommentEditor }
