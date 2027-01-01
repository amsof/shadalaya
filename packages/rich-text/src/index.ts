export { createRichText, isEmpty } from "./create.js"
export { normalizeDoc } from "./normalize.js"
export {
  allowsChild,
  inProfile,
  markSpec,
  markSpecs,
  nodeSpec,
  nodeSpecs,
  profiles,
  type AttributeSpec,
  type ContentSpec,
  type MarkName,
  type MarkSpec,
  type NodeName,
  type NodeSpec,
  type Profile,
} from "./spec.js"
export { getMentions, mentionText, toPlainText, type Mention } from "./text.js"
export type { RichText, RichTextMark, RichTextNode } from "./types.js"
export { upgradeRichText } from "./upgrade.js"
export {
  maxDepth,
  parseRichText,
  type Issue,
  type ParseOptions,
  type ParseResult,
} from "./validate.js"
