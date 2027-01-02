"use client"

import { Toolbar } from "@base-ui/react/toolbar"
import { Button } from "@shadalaya/react/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@shadalaya/react/dropdown-menu"
import { useEditorState } from "@tiptap/react"
import { ChevronDownIcon } from "lucide-react"
import * as React from "react"
import { useEditorContext } from "../hooks/use-editor-context.js"
import { withRef } from "../utils/with-ref.js"
import { EditorButton, type EditorButtonProps } from "./editor-toolbar.js"

type ControlProps = Omit<EditorButtonProps, "command">

const EditorUndo = /*#__PURE__*/ withRef(function EditorUndo(props: ControlProps) {
  return <EditorButton command="undo" {...props} />
})
const EditorRedo = /*#__PURE__*/ withRef(function EditorRedo(props: ControlProps) {
  return <EditorButton command="redo" {...props} />
})
const EditorBold = /*#__PURE__*/ withRef(function EditorBold(props: ControlProps) {
  return <EditorButton command="toggleBold" {...props} />
})
const EditorItalic = /*#__PURE__*/ withRef(function EditorItalic(props: ControlProps) {
  return <EditorButton command="toggleItalic" {...props} />
})
const EditorUnderline = /*#__PURE__*/ withRef(function EditorUnderline(props: ControlProps) {
  return <EditorButton command="toggleUnderline" {...props} />
})
const EditorStrike = /*#__PURE__*/ withRef(function EditorStrike(props: ControlProps) {
  return <EditorButton command="toggleStrike" {...props} />
})
const EditorCode = /*#__PURE__*/ withRef(function EditorCode(props: ControlProps) {
  return <EditorButton command="toggleCode" {...props} />
})
const EditorLink = /*#__PURE__*/ withRef(function EditorLink(props: ControlProps) {
  return <EditorButton command="editLink" {...props} />
})
const EditorBulletList = /*#__PURE__*/ withRef(function EditorBulletList(props: ControlProps) {
  return <EditorButton command="toggleBulletList" {...props} />
})
const EditorOrderedList = /*#__PURE__*/ withRef(function EditorOrderedList(props: ControlProps) {
  return <EditorButton command="toggleOrderedList" {...props} />
})
const EditorTaskList = /*#__PURE__*/ withRef(function EditorTaskList(props: ControlProps) {
  return <EditorButton command="toggleTaskList" {...props} />
})
const EditorBlockquote = /*#__PURE__*/ withRef(function EditorBlockquote(props: ControlProps) {
  return <EditorButton command="toggleBlockquote" {...props} />
})
const EditorCodeBlock = /*#__PURE__*/ withRef(function EditorCodeBlock(props: ControlProps) {
  return <EditorButton command="toggleCodeBlock" {...props} />
})
const EditorHorizontalRule = /*#__PURE__*/ withRef(function EditorHorizontalRule(props: ControlProps) {
  return <EditorButton command="insertHorizontalRule" {...props} />
})
const EditorHighlight = /*#__PURE__*/ withRef(function EditorHighlight(props: ControlProps) {
  return <EditorButton command="toggleHighlight" {...props} />
})

const EditorImage = /*#__PURE__*/ withRef(function EditorImage(props: ControlProps) {
  return <EditorButton command="insertImage" {...props} />
})

export type EditorCommandSelectProps = {
  /** Names the choice for screen readers, for example `Text style`. */
  label: string
  /** Commands of which one is active at a time. The first is shown when none is. */
  commands: readonly [string, ...string[]]
}

/** A menu of commands that exclude each other. Use it inside `EditorToolbar` or `EditorBubbleMenu`. */
const EditorCommandSelect = /*#__PURE__*/ withRef(function EditorCommandSelect({
  label,
  commands: names,
}: EditorCommandSelectProps) {
  const { editor, commands, editable, size } = useEditorContext()
  const options = names.map((name) => {
    const command = commands[name]
    if (!command) {
      throw new Error(`This editor has no "${name}" command. Add the feature that defines it to \`features\`.`)
    }
    return { name, ...command }
  })
  const active =
    useEditorState({
      editor,
      selector: ({ editor }) => options.find((option) => editor && option.isActive?.(editor))?.name,
    }) ?? names[0]
  const current = options.find((option) => option.name === active)!
  const Icon = current.icon

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Toolbar.Button
            aria-label={`${label}: ${current.label}`}
            disabled={!editable}
            render={<Button variant="ghost" size={size === "touch" ? "touch" : "sm"} />}
          />
        }
      >
        {Icon && <Icon />}
        <ChevronDownIcon data-icon="inline-end" className="opacity-50" />
      </DropdownMenuTrigger>
      {/* Choosing returns to the text, not to the button. */}
      <DropdownMenuContent className="w-auto" finalFocus={() => editor?.view.dom ?? true}>
        <DropdownMenuRadioGroup
          value={active}
          onValueChange={(name: string) => editor && commands[name]?.run(editor)}
        >
          {options.map(({ name, label, icon: Icon }) => (
            <DropdownMenuRadioItem key={name} value={name} closeOnClick>
              {Icon && <Icon />}
              {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
})

const EditorHeadingSelect = /*#__PURE__*/ withRef(function EditorHeadingSelect() {
  return (
    <EditorCommandSelect
      label="Text style"
      commands={["setParagraph", "setHeading1", "setHeading2", "setHeading3"]}
    />
  )
})

const EditorAlignSelect = /*#__PURE__*/ withRef(function EditorAlignSelect() {
  return (
    <EditorCommandSelect
      label="Alignment"
      commands={["alignLeft", "alignCenter", "alignRight", "justify"]}
    />
  )
})

const EditorCalloutSelect = /*#__PURE__*/ withRef(function EditorCalloutSelect() {
  return (
    <EditorCommandSelect
      label="Callout"
      commands={["removeCallout", "calloutInfo", "calloutSuccess", "calloutWarning", "calloutDanger"]}
    />
  )
})

export {
  EditorAlignSelect,
  EditorBlockquote,
  EditorBold,
  EditorBulletList,
  EditorCalloutSelect,
  EditorCode,
  EditorCodeBlock,
  EditorCommandSelect,
  EditorHeadingSelect,
  EditorHighlight,
  EditorHorizontalRule,
  EditorImage,
  EditorItalic,
  EditorLink,
  EditorOrderedList,
  EditorRedo,
  EditorStrike,
  EditorTaskList,
  EditorUnderline,
  EditorUndo,
}
