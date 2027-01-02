"use client"

import { Button } from "@shadalaya/react/button"
import { Input } from "@shadalaya/react/input"
import { Popover, PopoverContent } from "@shadalaya/react/popover"
import { getMarkRange, posToDOMRect, type Editor, type Range } from "@tiptap/core"
import { CheckIcon, ExternalLinkIcon, UnlinkIcon } from "lucide-react"
import * as React from "react"
import { useEditorContext } from "../hooks/use-editor-context.js"
import { withRef } from "../utils/with-ref.js"
import { isSafeHref, toHref } from "./link-href.js"

/** The link at the cursor as a whole, or else what is selected. */
function linkAt(editor: Editor): { range: Range; href: string } {
  const { from, to, $from } = editor.state.selection
  const type = editor.schema.marks.link!
  const range = getMarkRange($from, type) ?? undefined
  return {
    range: range && range.to >= to ? range : { from, to },
    href: String(editor.getAttributes("link").href ?? ""),
  }
}

export const LinkPopover = /*#__PURE__*/ withRef(function LinkPopover() {
  const { editor, editable, size } = useEditorContext()
  const [target, setTarget] = React.useState<ReturnType<typeof linkAt> | null>(null)
  const [invalid, setInvalid] = React.useState(false)
  const input = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (!editor || !editable) return
    const open = () => {
      setInvalid(false)
      setTarget(linkAt(editor))
    }
    editor.on("editLink", open)
    return () => void editor.off("editLink", open)
  }, [editor, editable])

  if (!editor) return null

  function close() {
    setTarget(null)
    editor?.commands.focus()
  }

  function save() {
    if (!editor || !target) return
    const text = input.current?.value.trim() ?? ""
    if (!text) return remove()
    const href = toHref(text)
    if (!href) return setInvalid(true)

    const { from, to } = target.range
    const chain = editor.chain().setTextSelection(target.range)
    if (from === to) {
      chain
        .insertContent({ type: "text", text, marks: [{ type: "link", attrs: { href } }] })
        .setMeta("preventAutolink", true)
    } else {
      chain.setLink({ href }).setTextSelection(to)
    }
    chain.run()
    close()
  }

  function remove() {
    if (editor && target) editor.chain().setTextSelection(target.range).unsetLink().run()
    close()
  }

  const iconSize = size === "touch" ? "icon-touch" : "icon"
  return (
    <Popover open={target !== null} onOpenChange={(open) => !open && close()}>
      <PopoverContent
        aria-label="Link"
        align="start"
        anchor={
          target && {
            getBoundingClientRect: () => posToDOMRect(editor.view, target.range.from, target.range.to),
          }
        }
        initialFocus={input}
        finalFocus={false}
        className="w-80 flex-row gap-1"
      >
        <Input
          ref={input}
          size={size}
          aria-label="Link address"
          aria-invalid={invalid || undefined}
          placeholder="example.com"
          defaultValue={target?.href}
          onChange={() => setInvalid(false)}
          onKeyDown={(event) => {
            // Not a form: React would also submit one that the editor is in.
            if (event.key !== "Enter" || event.nativeEvent.isComposing) return
            event.preventDefault()
            save()
          }}
        />
        <Button size={iconSize} aria-label="Save link" onClick={save}>
          <CheckIcon />
        </Button>
        {target?.href && (
          <>
            {isSafeHref(target.href) && (
              <Button
                size={iconSize}
                variant="ghost"
                aria-label="Open link"
                nativeButton={false}
                render={<a href={target.href} target="_blank" rel="noopener noreferrer" />}
              >
                <ExternalLinkIcon />
              </Button>
            )}
            <Button size={iconSize} variant="ghost" aria-label="Remove link" onClick={remove}>
              <UnlinkIcon />
            </Button>
          </>
        )}
      </PopoverContent>
    </Popover>
  )
})
