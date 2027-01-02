import { createRichText } from "./create.js"
import {
  allowsChild,
  inProfile,
  markSpec,
  nodeSpec,
  profiles,
  type AttributeSpec,
  type ContentSpec,
  type Profile,
} from "./spec.js"
import type { RichText, RichTextNode } from "./types.js"
import { currentVersion, upgradeRichText } from "./upgrade.js"

/** Far deeper than a person writes, and shallow enough to walk safely. */
export const maxDepth = 64

export type Issue = { path: string; message: string }

export type ParseOptions = {
  /** The profile this field accepts. Defaults to the one it was saved with. */
  profile?: Profile
  /** Reject content this version does not know, instead of reporting it in `unknown`. */
  strict?: boolean
}

export type ParseResult =
  | { ok: true; value: RichText; unknown: Issue[] }
  | { ok: false; issues: Issue[] }

/**
 * Checks untrusted input against the spec and returns it in normal form, with
 * fresh plain text. Content from a newer client passes by default, so that a
 * server or an app that is behind does not lose it.
 */
export function parseRichText(input: unknown, options: ParseOptions = {}): ParseResult {
  const fail = (path: string, message: string): ParseResult => ({
    ok: false,
    issues: [{ path, message }],
  })

  if (!isObject(input)) return fail("", "Expected an object")
  const saved = upgradeRichText(input)
  if (saved.v !== currentVersion) return fail("v", `Expected version ${currentVersion}`)

  if (!isProfile(saved.profile)) return fail("profile", `Expected one of ${profiles.join(", ")}`)
  const profile = options.profile ?? saved.profile

  if (!isObject(saved.doc) || saved.doc.type !== "doc") {
    return fail("doc", 'Expected a node of type "doc"')
  }

  const check = new Check(profile)
  check.node(saved.doc, "doc", 0)
  const issues = options.strict ? [...check.issues, ...check.unknown] : check.issues
  if (issues.length) return { ok: false, issues }

  // Every node has been checked to have this shape.
  const doc = saved.doc as unknown as RichTextNode
  return { ok: true, value: createRichText(doc, profile), unknown: check.unknown }
}

class Check {
  readonly issues: Issue[] = []
  readonly unknown: Issue[] = []

  constructor(private readonly profile: Profile) {}

  node(node: unknown, path: string, depth: number, parent?: ContentSpec): void {
    if (!isObject(node) || typeof node.type !== "string") {
      return this.issue(path, 'Expected an object with a "type"')
    }
    if (depth > maxDepth) return this.issue(path, `Nested more than ${maxDepth} levels deep`)

    const spec = nodeSpec(node.type)
    if (!spec) {
      this.unknown.push({ path, message: `Unknown node "${node.type}"` })
    } else if (!inProfile(spec, this.profile)) {
      this.issue(path, `"${node.type}" is not allowed in the ${this.profile} profile`)
    } else if (parent && !allowsChild(parent, node.type)) {
      this.issue(path, `"${node.type}" is not allowed here`)
    }

    if ((node.type === "text" || node.text != null) && typeof node.text !== "string") {
      this.issue(`${path}.text`, "Expected a string")
    }
    this.attrs(node.attrs, spec && (spec.attrs ?? {}), `${path}.attrs`)
    this.marks(node.marks, path, parent)
    this.content(node.content, spec && (spec.content ?? { of: [] }), path, depth)
  }

  /** Without a spec, only the shape is checked, because other code walks it. */
  private content(content: unknown, spec: ContentSpec | undefined, path: string, depth: number): void {
    if (content != null && !Array.isArray(content)) {
      return this.issue(`${path}.content`, "Expected an array")
    }
    const children: unknown[] = content ?? []

    if (spec?.required && !children.length) this.issue(`${path}.content`, "Must not be empty")
    const first = children[0]
    if (spec?.first && isObject(first) && first.type !== spec.first && nodeSpec(String(first.type))) {
      this.issue(`${path}.content[0]`, `Expected a "${spec.first}" first`)
    }
    children.forEach((child, i) => this.node(child, `${path}.content[${i}]`, depth + 1, spec))
  }

  private marks(marks: unknown, path: string, parent: ContentSpec | undefined): void {
    if (marks == null) return
    if (!Array.isArray(marks)) return this.issue(`${path}.marks`, "Expected an array")
    if (parent?.plain && marks.length) this.issue(`${path}.marks`, "Text here cannot be styled")

    marks.forEach((mark: unknown, i) => {
      const at = `${path}.marks[${i}]`
      if (!isObject(mark) || typeof mark.type !== "string") {
        return this.issue(at, 'Expected an object with a "type"')
      }
      const spec = markSpec(mark.type)
      if (!spec) {
        this.unknown.push({ path: at, message: `Unknown mark "${mark.type}"` })
      } else if (!inProfile(spec, this.profile)) {
        this.issue(at, `"${mark.type}" is not allowed in the ${this.profile} profile`)
      }
      this.attrs(mark.attrs, spec && (spec.attrs ?? {}), `${at}.attrs`)
    })
  }

  private attrs(
    attrs: unknown,
    specs: Readonly<Record<string, AttributeSpec>> | undefined,
    path: string,
  ): void {
    if (attrs != null && !isObject(attrs)) return this.issue(path, "Expected an object")
    if (!specs) return
    const values = attrs ?? {}

    for (const [name, spec] of Object.entries(specs)) {
      if (spec.required && values[name] == null) this.issue(`${path}.${name}`, "Required")
    }
    for (const [name, value] of Object.entries(values)) {
      if (value == null) continue
      const at = `${path}.${name}`
      const spec = Object.hasOwn(specs, name) ? specs[name] : undefined
      if (!spec) {
        this.unknown.push({ path: at, message: `Unknown attribute "${name}"` })
        continue
      }
      const problem = attributeProblem(value, spec)
      if (problem) this.issue(at, problem)
      else if (spec.values && !spec.values.includes(value as string)) {
        this.unknown.push({ path: at, message: `Unknown value "${String(value)}"` })
      }
    }
  }

  private issue(path: string, message: string): void {
    this.issues.push({ path, message })
  }
}

function attributeProblem(value: unknown, spec: AttributeSpec): string | undefined {
  const typed = spec.type === "integer" ? Number.isInteger(value) : typeof value === spec.type
  if (!typed) return `Expected ${spec.type === "integer" ? "an" : "a"} ${spec.type}`
  if (spec.min !== undefined && (value as number) < spec.min) return `Must be ${spec.min} or more`
  if (spec.max !== undefined && (value as number) > spec.max) return `Must be ${spec.max} or less`
  if (spec.pattern && !new RegExp(spec.pattern).test(value as string)) {
    return `Must match ${spec.pattern}`
  }
  return undefined
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function isProfile(value: unknown): value is Profile {
  return profiles.some((profile) => profile === value)
}
