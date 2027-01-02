"use client"

import { Button } from "@shadalaya/react/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@shadalaya/react/dropdown-menu"
import type { Editor } from "@tiptap/core"
import { NodeSelection, Selection } from "@tiptap/pm/state"
import { GripVerticalIcon } from "lucide-react"
import * as React from "react"
import { useEditorContext } from "../hooks/use-editor-context.js"
import { withRef } from "../utils/with-ref.js"
import { formatShortcut } from "./shortcut.js"

const actions = ["moveBlockUp", "moveBlockDown", "duplicateBlock", "deleteBlock"]

type Block = { pos: number; element: HTMLElement }

/** The top-level block at this height, or the one that holds the cursor. */
function blockAt(editor: Editor, y?: number): Block | undefined {
  const { doc, selection } = editor.state
  let found: Block | undefined
  doc.forEach((node, pos) => {
    const element = editor.view.nodeDOM(pos)
    if (found || !(element instanceof HTMLElement)) return
    const { top, bottom } = element.getBoundingClientRect()
    const isHere =
      y === undefined ? selection.from >= pos && selection.from < pos + node.nodeSize : y >= top && y < bottom
    if (isHere) found = { pos, element }
  })
  return found
}

/** A grip beside the block under the pointer, or else the one with the cursor. Drag it, or press it for a menu. */
export const BlockHandle = /*#__PURE__*/ withRef(function BlockHandle() {
  const { editor, editable, commands, size } = useEditorContext()
  const handle = React.useRef<HTMLDivElement>(null)
  const [block, setBlock] = React.useState<(Block & { top: number }) | null>(null)
  const [open, setOpen] = React.useState(false)
  const isOpen = React.useRef(open)
  React.useLayoutEffect(() => {
    isOpen.current = open
  })

  React.useEffect(() => {
    if (!editor || !editable) return setBlock(null)
    const textbox = editor.view.dom
    const root = textbox.closest<HTMLElement>("[data-slot=editor]")
    if (!root) return
    let pointer: number | undefined

    const update = () => {
      if (isOpen.current) return
      const next =
        (pointer !== undefined ? blockAt(editor, pointer) : undefined) ?? (editor.isFocused ? blockAt(editor) : undefined)
      if (!next) return setBlock(null)
      const top = next.element.getBoundingClientRect().top - root.getBoundingClientRect().top
      setBlock((block) =>
        block?.pos === next.pos && block.element === next.element && block.top === top ? block : { ...next, top },
      )
    }
    const onMove = (event: PointerEvent) => {
      // On the way to the handle, the block beside it stays the one.
      if (event.pointerType !== "mouse" || handle.current?.contains(event.target as Node)) return
      pointer = event.clientY
      update()
    }
    const onLeave = () => {
      pointer = undefined
      update()
    }
    const onBlur = ({ event }: { event: FocusEvent }) => {
      if (!handle.current?.contains(event.relatedTarget as Node | null)) update()
    }
    root.addEventListener("pointermove", onMove)
    root.addEventListener("pointerleave", onLeave)
    editor.on("transaction", update)
    editor.on("focus", update)
    editor.on("blur", onBlur)
    const resize = new ResizeObserver(update)
    resize.observe(textbox)
    return () => {
      root.removeEventListener("pointermove", onMove)
      root.removeEventListener("pointerleave", onLeave)
      editor.off("transaction", update)
      editor.off("focus", update)
      editor.off("blur", onBlur)
      resize.disconnect()
    }
  }, [editor, editable])

  if (!editor || !block) return null

  /** The commands act on the selection, so it moves into the block unless it is there already. */
  const select = () => {
    const { doc, selection, tr } = editor.state
    const node = doc.nodeAt(block.pos)
    if (!node || (selection.from >= block.pos && selection.to <= block.pos + node.nodeSize)) return
    const target = node.isAtom ? NodeSelection.create(doc, block.pos) : Selection.near(doc.resolve(block.pos + 1))
    editor.view.dispatch(tr.setSelection(target))
  }

  const onDragStart = (event: React.DragEvent) => {
    const { view, state } = editor
    const selection = NodeSelection.create(state.doc, block.pos)
    view.dispatch(state.tr.setSelection(selection))
    const slice = selection.content()
    const { dom, text } = view.serializeForClipboard(slice)
    event.dataTransfer.clearData()
    event.dataTransfer.setData("text/html", dom.innerHTML)
    event.dataTransfer.setData("text/plain", text)
    event.dataTransfer.effectAllowed = "copyMove"
    event.dataTransfer.setDragImage(block.element, 0, 0)
    view.dragging = { slice, move: true }
  }

  return (
    <div
      ref={handle}
      data-slot="editor-block-handle"
      className="absolute left-0 z-10 -translate-x-1/2"
      style={{ top: block.top }}
    >
      <DropdownMenu
        open={open}
        onOpenChange={(open, { event }) => {
          // A press may be the start of a drag. The click opens it.
          if (open && event.type !== "click" && !event.type.startsWith("key")) return
          if (open) select()
          setOpen(open)
        }}
      >
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              size={size === "touch" ? "icon-touch" : "icon-xs"}
              aria-label="Block actions"
              draggable
              onDragStart={onDragStart}
              onDragEnd={() => (editor.view.dragging = null)}
              onClick={() => {
                select()
                setOpen(true)
              }}
              // The keys do the same from the text, so the handle adds no stop between fields.
              tabIndex={-1}
              className="w-4 cursor-grab bg-background text-muted-foreground active:cursor-grabbing"
            />
          }
        >
          <GripVerticalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-auto" finalFocus={() => editor.view.dom}>
          {actions.map((name) => {
            const { label, icon: Icon, shortcut, run, isEnabled } = commands[name]!
            return (
              <DropdownMenuItem key={name} disabled={isEnabled?.(editor) === false} onClick={() => run(editor)}>
                {Icon && <Icon />}
                {label}
                {shortcut && <DropdownMenuShortcut aria-hidden>{formatShortcut(shortcut)}</DropdownMenuShortcut>}
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
})
