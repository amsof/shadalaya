"use client"

import { EditorContent } from "../lib/editor-parts.js"
import { EditorRoot, type EditorRootProps } from "../lib/editor-root.js"
import { withRef } from "../utils/with-ref.js"

export type MentionInputProps = Omit<EditorRootProps, "profile" | "features">

/** A text box with mentions and no text styles. Children go below the text, for example an `EditorFooter`. */
const MentionInput = /*#__PURE__*/ withRef(function MentionInput({
  children,
  ...props
}: MentionInputProps) {
  return (
    <EditorRoot profile="plain" features={[]} {...props}>
      <EditorContent />
      {children}
    </EditorRoot>
  )
})

export { MentionInput }
