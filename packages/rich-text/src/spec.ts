/** Each profile allows everything the ones before it allow. */
export const profiles = ["plain", "comment", "document"] as const

export type Profile = (typeof profiles)[number]

export type AttributeSpec = {
  type: "string" | "integer" | "boolean"
  required?: true
  /** Left out of a saved document, so every client writes the same thing. */
  default?: string | number | boolean
  min?: number
  max?: number
  /** Known values. A later version may add one, so others count as unknown, not invalid. */
  values?: readonly string[]
  /** A string that does not match is always invalid. */
  pattern?: string
}

type Group = "block" | "inline"

export type ContentSpec = {
  /** Groups or node names. */
  of: readonly string[]
  /** At least one child is required. */
  required?: true
  /** The first child must be this node. */
  first?: string
  /** Text inside carries no marks. */
  plain?: true
}

export type NodeSpec = {
  /** The smallest profile that allows this node. */
  profile: Profile
  group?: Group
  attrs?: Readonly<Record<string, AttributeSpec>>
  content?: ContentSpec
}

export type MarkSpec = {
  profile: Profile
  attrs?: Readonly<Record<string, AttributeSpec>>
}

const inline: ContentSpec = { of: ["inline"] }
const blocks: ContentSpec = { of: ["block"], required: true }
const item: ContentSpec = { of: ["block"], required: true, first: "paragraph" }

const textAlign: AttributeSpec = {
  type: "string",
  values: ["left", "center", "right", "justify"],
  default: "left",
}
const span: AttributeSpec = { type: "integer", min: 1, default: 1 }

/**
 * Every node a version 1 document can hold. `schema/v1.json` is generated from
 * this table. Adding to it is safe: older clients keep what they do not know.
 */
export const nodeSpecs = {
  doc: { profile: "plain", content: { of: ["block"] } },
  text: { profile: "plain", group: "inline" },
  paragraph: { profile: "plain", group: "block", attrs: { textAlign }, content: inline },
  hardBreak: { profile: "plain", group: "inline" },
  mention: {
    profile: "plain",
    group: "inline",
    attrs: {
      kind: { type: "string", required: true },
      id: { type: "string", required: true },
      label: { type: "string", required: true },
    },
  },

  bulletList: { profile: "comment", group: "block", content: { of: ["listItem"], required: true } },
  orderedList: {
    profile: "comment",
    group: "block",
    attrs: { start: { type: "integer", default: 1 } },
    content: { of: ["listItem"], required: true },
  },
  listItem: { profile: "comment", content: item },
  taskList: { profile: "comment", group: "block", content: { of: ["taskItem"], required: true } },
  taskItem: {
    profile: "comment",
    attrs: { checked: { type: "boolean", default: false } },
    content: item,
  },

  heading: {
    profile: "document",
    group: "block",
    attrs: { level: { type: "integer", required: true, min: 1, max: 6 }, textAlign },
    content: inline,
  },
  blockquote: { profile: "document", group: "block", content: blocks },
  codeBlock: {
    profile: "document",
    group: "block",
    attrs: { language: { type: "string" } },
    content: { of: ["text"], plain: true },
  },
  horizontalRule: { profile: "document", group: "block" },
  callout: {
    profile: "document",
    group: "block",
    attrs: {
      tone: { type: "string", values: ["info", "success", "warning", "danger"], default: "info" },
    },
    content: blocks,
  },
  image: {
    profile: "document",
    group: "block",
    attrs: {
      fileId: { type: "string", required: true },
      alt: { type: "string" },
      width: { type: "integer", min: 1 },
      height: { type: "integer", min: 1 },
    },
  },
  table: { profile: "document", group: "block", content: { of: ["tableRow"], required: true } },
  tableRow: { profile: "document", content: { of: ["tableHeader", "tableCell"], required: true } },
  tableHeader: { profile: "document", attrs: { colspan: span, rowspan: span }, content: blocks },
  tableCell: { profile: "document", attrs: { colspan: span, rowspan: span }, content: blocks },
} satisfies Record<string, NodeSpec>

/** Every text style, in the order a saved document lists them. */
export const markSpecs = {
  link: {
    profile: "comment",
    attrs: { href: { type: "string", required: true, pattern: "^(https?://|mailto:|tel:)" } },
  },
  bold: { profile: "comment" },
  italic: { profile: "comment" },
  underline: { profile: "comment" },
  strike: { profile: "comment" },
  code: { profile: "comment" },
  highlight: {
    profile: "document",
    attrs: {
      color: {
        type: "string",
        required: true,
        values: ["yellow", "green", "blue", "pink", "purple", "orange"],
      },
    },
  },
} satisfies Record<string, MarkSpec>

export type NodeName = keyof typeof nodeSpecs
export type MarkName = keyof typeof markSpecs

export function nodeSpec(type: string): NodeSpec | undefined {
  return Object.hasOwn(nodeSpecs, type) ? nodeSpecs[type as NodeName] : undefined
}

export function markSpec(type: string): MarkSpec | undefined {
  return Object.hasOwn(markSpecs, type) ? markSpecs[type as MarkName] : undefined
}

export function inProfile(spec: NodeSpec | MarkSpec, profile: Profile): boolean {
  return profiles.indexOf(spec.profile) <= profiles.indexOf(profile)
}

/** Whether a known node may be a child here. */
export function allowsChild(content: ContentSpec, type: string): boolean {
  const group = nodeSpec(type)?.group
  return content.of.includes(type) || (group !== undefined && content.of.includes(group))
}
