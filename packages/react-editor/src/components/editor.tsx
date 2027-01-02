"use client"

import type { Profile } from "@shadalaya/rich-text"
import { defaultFeatures } from "../features/defaults.js"
import { EditorCharacterCount, EditorContent, EditorFooter } from "../lib/editor-parts.js"
import { EditorRoot, type EditorRootProps } from "../lib/editor-root.js"
import type { EditorFeature } from "../lib/feature.js"
import { withRef } from "../utils/with-ref.js"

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

export { Editor, EditorCharacterCount, EditorContent, EditorFooter }
