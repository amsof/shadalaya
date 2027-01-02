"use client"

import { Toolbar } from "@base-ui/react/toolbar"
import { Button } from "@shadalaya/react/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@shadalaya/react/dropdown-menu"
import { useEditorState } from "@tiptap/react"
import { ChevronDownIcon, TableIcon, type LucideIcon } from "lucide-react"
import * as React from "react"
import { useEditorContext } from "../hooks/use-editor-context.js"
import type { EditorCommand } from "../lib/feature.js"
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

/** What both menus open from. A tab stop of the toolbar, so it keeps the arrow keys. */
const MenuTrigger = /*#__PURE__*/ withRef(function MenuTrigger({
  icon: Icon,
  ...props
}: { icon: LucideIcon | undefined } & Toolbar.Button.Props) {
  const { editable, size } = useEditorContext()
  return (
    <DropdownMenuTrigger
      render={
        <Toolbar.Button
          disabled={!editable}
          render={<Button variant="ghost" size={size === "touch" ? "touch" : "sm"} />}
          {...props}
        />
      }
    >
      {Icon && <Icon />}
      <ChevronDownIcon data-icon="inline-end" className="opacity-50" />
    </DropdownMenuTrigger>
  )
})

function findCommand(commands: Readonly<Record<string, EditorCommand>>, name: string): EditorCommand {
  const command = commands[name]
  if (!command) {
    throw new Error(`This editor has no "${name}" command. Add the feature that defines it to \`features\`.`)
  }
  return command
}

/** A menu of commands that exclude each other. Use it inside `EditorToolbar` or `EditorBubbleMenu`. */
const EditorCommandSelect = /*#__PURE__*/ withRef(function EditorCommandSelect({
  label,
  commands: names,
}: EditorCommandSelectProps) {
  const { editor, commands } = useEditorContext()
  const options = names.map((name) => ({ name, ...findCommand(commands, name) }))
  const active =
    useEditorState({
      editor,
      selector: ({ editor }) => options.find((option) => editor && option.isActive?.(editor))?.name,
    }) ?? names[0]
  const current = options.find((option) => option.name === active)!

  return (
    <DropdownMenu>
      <MenuTrigger icon={current.icon} aria-label={`${label}: ${current.label}`} />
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

export type EditorCommandMenuProps = {
  label: string
  icon: LucideIcon
  /** Commands in groups. Those that cannot run at the cursor are left out. */
  commands: readonly (readonly string[])[]
}

/** A menu of actions. Use it inside `EditorToolbar` or `EditorBubbleMenu`. */
const EditorCommandMenu = /*#__PURE__*/ withRef(function EditorCommandMenu({
  label,
  icon,
  commands: groups,
}: EditorCommandMenuProps) {
  const { editor, commands } = useEditorContext()
  const available = useEditorState({
    editor,
    selector: ({ editor }) =>
      groups
        .map((names) => names.filter((name) => editor && (findCommand(commands, name).isEnabled?.(editor) ?? true)))
        .filter((names) => names.length),
  })
  return (
    <DropdownMenu>
      <MenuTrigger icon={icon} aria-label={label} disabled={!available?.length} />
      <DropdownMenuContent className="w-auto" finalFocus={() => editor?.view.dom ?? true}>
        {available?.map((names, i) => (
          <React.Fragment key={names.join()}>
            {i > 0 && <DropdownMenuSeparator />}
            <DropdownMenuGroup>
              {names.map((name) => {
                const { label, icon: Icon, run } = findCommand(commands, name)
                return (
                  <DropdownMenuItem key={name} onClick={() => editor && run(editor)}>
                    {Icon && <Icon />}
                    {label}
                  </DropdownMenuItem>
                )
              })}
            </DropdownMenuGroup>
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
})

/** Inserts a table, or changes the one the cursor is in. */
const EditorTableMenu = /*#__PURE__*/ withRef(function EditorTableMenu() {
  return (
    <EditorCommandMenu
      label="Table"
      icon={TableIcon}
      commands={[
        ["insertTable"],
        ["addRowBefore", "addRowAfter", "addColumnBefore", "addColumnAfter"],
        ["toggleHeaderRow"],
        ["deleteRow", "deleteColumn", "deleteTable"],
      ]}
    />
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
  EditorCommandMenu,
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
  EditorTableMenu,
  EditorTaskList,
  EditorUnderline,
  EditorUndo,
}
