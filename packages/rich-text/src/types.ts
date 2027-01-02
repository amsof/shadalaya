import type { Profile } from "./spec.js"

/** A text style. The known names are `MarkName`; a newer client may save others. */
export interface RichTextMark {
  type: string
  attrs?: Record<string, unknown>
}

/** A block or inline item. The known names are `NodeName`; a newer client may save others. */
export interface RichTextNode {
  type: string
  attrs?: Record<string, unknown>
  content?: RichTextNode[]
  marks?: RichTextMark[]
  text?: string
}

/** What a rich text field saves. */
export interface RichText {
  v: 1
  profile: Profile
  /** A plain copy of `doc` for search and previews. Always regenerated, never edited. */
  text: string
  doc: RichTextNode
}
