import { inProfile, markSpecs, nodeSpecs, type MarkName, type NodeName, type Profile } from "@shadalaya/rich-text"
import type { AnyExtension, Editor } from "@tiptap/core"
import type { LucideIcon } from "lucide-react"
import type * as React from "react"
import type { SuggestionSource } from "./suggestion-menu.js"

export type EditorCommand = {
  label: string
  icon?: LucideIcon
  /** Shown with the label, for example `Mod-Shift-H`. The extension is what handles the keys. */
  shortcut?: string
  run: (editor: Editor) => void
  /** Lists the command in the slash menu. The text holds other words to find it by, and may be empty. */
  slash?: string
  /** Whether the command's effect is on at the cursor. Leave it out for a one-time action. */
  isActive?: (editor: Editor) => boolean
  /** Whether it can run now. Defaults to always. */
  isEnabled?: (editor: Editor) => boolean
}

export type EditorFeature = {
  name: string
  /** What this feature can put in a saved document. Each must exist in `@shadalaya/rich-text`. */
  saves?: { nodes?: readonly NodeName[]; marks?: readonly MarkName[] }
  extensions: () => AnyExtension[]
  commands?: Readonly<Record<string, EditorCommand>>
  /** A menu that opens when a character is typed. Gets the commands of every feature. */
  suggestion?: (commands: Readonly<Record<string, EditorCommand>>) => SuggestionSource
  /** Rendered once inside the editor, for a popover of this feature. */
  Overlay?: React.ComponentType
}

/** Describes one thing an editor can do. See "Adding a feature" in the README. */
export function defineEditorFeature<const Feature extends EditorFeature>(feature: Feature): Feature {
  return feature
}

/** A profile promises what a field can hold, so a feature may not save more than it allows. */
export function assertInProfile(features: readonly EditorFeature[], profile: Profile): void {
  for (const { name, saves } of features) {
    const outside = [
      ...(saves?.nodes ?? []).filter((node) => !inProfile(nodeSpecs[node], profile)),
      ...(saves?.marks ?? []).filter((mark) => !inProfile(markSpecs[mark], profile)),
    ]
    if (outside.length) {
      throw new Error(`The "${name}" feature saves ${outside.join(", ")}, which the ${profile} profile does not allow.`)
    }
  }
}
