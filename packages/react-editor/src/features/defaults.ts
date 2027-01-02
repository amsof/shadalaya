import type { Profile } from "@shadalaya/rich-text"
import type { EditorFeature } from "../lib/feature.js"
import { blockActions } from "./block-actions.js"
import { blockquote, codeBlock, horizontalRule } from "./blocks.js"
import { callouts } from "./callouts.js"
import { commentFeatures } from "./comment.js"
import { heading } from "./heading.js"
import { highlight } from "./highlight.js"
import { image } from "./image.js"
import { slashMenu } from "./slash-menu.js"
import { table } from "./table.js"
import { textAlign } from "./text-align.js"

/** What `Editor` can do in each profile when it gets no `features`. */
export const defaultFeatures: Readonly<Record<Profile, readonly EditorFeature[]>> = {
  plain: [],
  comment: commentFeatures,
  // In the order the slash menu lists them.
  document: [
    heading, ...commentFeatures, blockquote, codeBlock, horizontalRule, callouts, image, table,
    highlight,
    textAlign, slashMenu, blockActions,
  ],
}
