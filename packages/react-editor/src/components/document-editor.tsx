"use client"

import { defaultFeatures } from "../features/defaults.js"
import { EditorContent } from "../lib/editor-parts.js"
import { EditorRoot, type EditorRootProps } from "../lib/editor-root.js"
import { withRef } from "../utils/with-ref.js"
import {
  EditorAlignSelect,
  EditorBlockquote,
  EditorBold,
  EditorBulletList,
  EditorCalloutSelect,
  EditorCode,
  EditorCodeBlock,
  EditorHeadingSelect,
  EditorHighlight,
  EditorHorizontalRule,
  EditorImage,
  EditorItalic,
  EditorLink,
  EditorOrderedList,
  EditorRedo,
  EditorStrike,
  EditorTableMenu,
  EditorTaskList,
  EditorUnderline,
  EditorUndo,
} from "./editor-controls.js"
import { EditorToolbar, EditorToolbarGroup } from "./editor-toolbar.js"

export type DocumentEditorProps = Omit<EditorRootProps, "profile" | "features">

/** A page editor with everything the format holds. Typing `/` inserts a block. Children go below the text. */
const DocumentEditor = /*#__PURE__*/ withRef(function DocumentEditor({
  children,
  ...props
}: DocumentEditorProps) {
  return (
    <EditorRoot profile="document" features={defaultFeatures.document} {...props}>
      <EditorToolbar className="gap-x-2">
        <EditorToolbarGroup>
          <EditorUndo />
          <EditorRedo />
        </EditorToolbarGroup>
        <EditorToolbarGroup>
          <EditorHeadingSelect />
          <EditorAlignSelect />
          <EditorCalloutSelect />
        </EditorToolbarGroup>
        <EditorToolbarGroup>
          <EditorBold />
          <EditorItalic />
          <EditorUnderline />
          <EditorStrike />
          <EditorCode />
          <EditorHighlight />
          <EditorLink />
        </EditorToolbarGroup>
        <EditorToolbarGroup>
          <EditorBulletList />
          <EditorOrderedList />
          <EditorTaskList />
        </EditorToolbarGroup>
        <EditorToolbarGroup>
          <EditorBlockquote />
          <EditorCodeBlock />
          {props.uploadFile && <EditorImage />}
          <EditorHorizontalRule />
          <EditorTableMenu />
        </EditorToolbarGroup>
      </EditorToolbar>
      <EditorContent />
      {children}
    </EditorRoot>
  )
})

export { DocumentEditor }
