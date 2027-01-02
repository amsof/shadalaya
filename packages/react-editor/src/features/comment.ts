import type { EditorFeature } from "../lib/feature.js"
import { bold } from "./bold.js"
import { code } from "./code.js"
import { italic } from "./italic.js"
import { link } from "./link.js"
import { lists } from "./lists.js"
import { strike } from "./strike.js"
import { underline } from "./underline.js"

/** Everything the `comment` profile allows. Apart, so that `CommentEditor` loads no more. */
export const commentFeatures: readonly EditorFeature[] = [
  bold, italic, underline, strike, code, link, lists,
]
