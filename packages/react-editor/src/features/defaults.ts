import type { Profile } from "@shadalaya/rich-text"
import type { EditorFeature } from "../lib/feature.js"
import { bold } from "./bold.js"
import { code } from "./code.js"
import { italic } from "./italic.js"
import { strike } from "./strike.js"
import { underline } from "./underline.js"

const comment: readonly EditorFeature[] = [bold, italic, underline, strike, code]

/** What `Editor` can do in each profile when it gets no `features`. */
export const defaultFeatures: Readonly<Record<Profile, readonly EditorFeature[]>> = {
  plain: [],
  comment,
  document: comment,
}
