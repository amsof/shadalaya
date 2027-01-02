"use client"

import { Toolbar } from "@base-ui/react/toolbar"
import { Button } from "@shadalaya/react/button"
import { Kbd } from "@shadalaya/react/kbd"
import { Toggle } from "@shadalaya/react/toggle"
import { Tooltip, TooltipContent, TooltipTrigger } from "@shadalaya/react/tooltip"
import { cn } from "@shadalaya/react/utils/cn"
import * as React from "react"
import { useEditorCommand } from "../hooks/use-editor-command.js"
import { useEditorContext } from "../hooks/use-editor-context.js"
import { formatShortcut } from "../lib/shortcut.js"
import { withRef } from "../utils/with-ref.js"

/** One tab stop. The arrow keys move between its controls. */
const EditorToolbar = /*#__PURE__*/ withRef(function EditorToolbar({
  className,
  ...props
}: Toolbar.Root.Props) {
  return (
    <Toolbar.Root
      data-slot="editor-toolbar"
      aria-label="Formatting"
      className={cn("flex flex-wrap items-center gap-1 border-b border-input p-1", className)}
      {...props}
    />
  )
})

const EditorToolbarGroup = /*#__PURE__*/ withRef(function EditorToolbarGroup({
  className,
  ...props
}: Toolbar.Group.Props) {
  return (
    <Toolbar.Group
      data-slot="editor-toolbar-group"
      className={cn("flex items-center gap-0.5", className)}
      {...props}
    />
  )
})

const EditorToolbarSeparator = /*#__PURE__*/ withRef(function EditorToolbarSeparator({
  className,
  ...props
}: Toolbar.Separator.Props) {
  return (
    <Toolbar.Separator
      data-slot="editor-toolbar-separator"
      className={cn("mx-0.5 h-5 w-px shrink-0 bg-border", className)}
      {...props}
    />
  )
})

export type EditorButtonProps = Omit<Toolbar.Button.Props, "render"> & {
  /** A command of one of the editor's features, such as `toggleBold`. */
  command: string
}

/** Use inside `EditorToolbar` or `EditorBubbleMenu`. Its icon, label and state come from the command. */
const EditorButton = /*#__PURE__*/ withRef(function EditorButton({
  command: name,
  children,
  disabled,
  ...props
}: EditorButtonProps) {
  const { size } = useEditorContext()
  const { command, isActive, isEnabled, run } = useEditorCommand(name)
  const Icon = command.icon

  const control = command.isActive ? (
    <Toggle size={size === "touch" ? "touch" : "sm"} pressed={isActive} onPressedChange={run} />
  ) : (
    <Button variant="ghost" size={size === "touch" ? "icon-touch" : "icon-sm"} onClick={run} />
  )
  return (
    <Tooltip>
      <TooltipTrigger
        delay={500}
        render={
          <Toolbar.Button
            data-slot="editor-button"
            aria-label={command.label}
            disabled={disabled || !isEnabled}
            // Keeps focus and the selection in the text.
            onMouseDown={(event) => event.preventDefault()}
            render={control}
            {...props}
          />
        }
      >
        {children ?? (Icon ? <Icon /> : command.label)}
      </TooltipTrigger>
      <TooltipContent>
        {command.label}
        {command.shortcut && <Kbd>{formatShortcut(command.shortcut)}</Kbd>}
      </TooltipContent>
    </Tooltip>
  )
})

export { EditorButton, EditorToolbar, EditorToolbarGroup, EditorToolbarSeparator }
