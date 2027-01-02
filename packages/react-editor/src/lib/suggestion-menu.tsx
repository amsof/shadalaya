"use client"

import { Popover, PopoverContent } from "@shadalaya/react/popover"
import { Spinner } from "@shadalaya/react/spinner"
import { cn } from "@shadalaya/react/utils/cn"
import { Extension, type Editor, type Range } from "@tiptap/core"
import { PluginKey } from "@tiptap/pm/state"
import { Suggestion, exitSuggestion, type SuggestionProps } from "@tiptap/suggestion"
import * as React from "react"
import { withRef } from "../utils/with-ref.js"

export type SuggestionOption = {
  key: string
  content: React.ReactNode
  /** Changes the document. `range` is the trigger and what was typed after it. */
  select: (editor: Editor, range: Range) => void | Promise<void>
}

/** What one trigger character suggests. */
export type SuggestionSource = {
  name: string
  trigger: string
  label: string
  debounce: number
  search: (
    query: string,
    signal: AbortSignal,
    editor: Editor,
  ) => readonly SuggestionOption[] | Promise<readonly SuggestionOption[]>
}

type OpenMenu = {
  name: string
  key: PluginKey
  query: string
  range: Range
  rect: () => DOMRect | null
}

/** Connects the ProseMirror plugins, which see the typing, to the React menu. */
export class SuggestionController {
  menu: OpenMenu | null = null
  /** Set by the menu. Returns whether it used the key. */
  onKeyDown: (event: KeyboardEvent) => boolean = () => false
  private readonly listeners = new Set<() => void>()

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => void this.listeners.delete(listener)
  }

  readonly getMenu = () => this.menu

  setMenu(menu: OpenMenu | null) {
    this.menu = menu
    this.listeners.forEach((listener) => listener())
  }
}

export function suggestionExtension(
  sources: readonly Pick<SuggestionSource, "name" | "trigger">[],
  controller: SuggestionController,
) {
  return Extension.create({
    name: "suggestionMenu",
    // The open menu gets Enter before anything else does.
    priority: 200,
    addProseMirrorPlugins() {
      return sources.map(({ name, trigger }) => {
        const key = new PluginKey(`suggestion-${name}`)
        const open = ({ query, range, clientRect }: SuggestionProps) =>
          controller.setMenu({ name, key, query, range, rect: () => clientRect?.() ?? null })

        return Suggestion({
          editor: this.editor,
          char: trigger,
          pluginKey: key,
          // Code is full of these characters, and holds only text.
          allow: ({ state, range }) => {
            const $from = state.doc.resolve(range.from + 1)
            return !$from.parent.type.spec.code && !state.schema.marks.code?.isInSet($from.marks())
          },
          // The menu searches by itself, to keep results with the query they answer.
          render: () => ({
            onStart: open,
            onUpdate: open,
            onExit: () => {
              // When one trigger replaces another, the new menu may open before this one closes.
              if (controller.menu?.name === name) controller.setMenu(null)
            },
            onKeyDown: ({ event }) => controller.onKeyDown(event),
          }),
        })
      })
    },
  })
}

type Results = {
  name: string
  query: string
  options: readonly SuggestionOption[]
  failed?: boolean
}

export const SuggestionMenu = /*#__PURE__*/ withRef(function SuggestionMenu({
  editor,
  controller,
  sources,
  size,
}: {
  editor: Editor
  controller: SuggestionController
  sources: readonly SuggestionSource[]
  size: "default" | "touch"
}) {
  const menu = React.useSyncExternalStore(controller.subscribe, controller.getMenu, () => null)
  const source = sources.find(({ name }) => name === menu?.name)
  const latestSource = React.useRef(source)
  const [results, setResults] = React.useState<Results | null>(null)
  const [active, setActive] = React.useState(0)
  const [selecting, setSelecting] = React.useState(false)
  const id = React.useId()

  const name = menu?.name
  const query = menu?.query

  // Results of another trigger or an older query are never shown or picked.
  const current = results && results.name === name && results.query === query ? results : null
  const options = current?.options ?? []
  const busy = selecting || !current
  const activeId = menu && !busy && options[active] ? `${id}-${active}` : undefined

  React.useLayoutEffect(() => {
    latestSource.current = source
    controller.onKeyDown = onKeyDown
  })

  React.useEffect(() => {
    setActive(0)
    setSelecting(false)
    const source = latestSource.current
    if (!source || name === undefined || query === undefined) return setResults(null)

    const abort = new AbortController()
    const finish = (options: readonly SuggestionOption[], failed = false) => {
      if (!abort.signal.aborted) setResults({ name, query, options, failed })
    }
    const search = async () => {
      try {
        finish(await source.search(query, abort.signal, editor))
      } catch {
        finish([], true)
      }
    }
    const timer = setTimeout(search, source.debounce)
    return () => {
      clearTimeout(timer)
      abort.abort()
    }
  }, [editor, name, query])

  const isOpen = Boolean(menu && source)
  React.useEffect(() => {
    if (!isOpen) return
    const close = () => dismiss()
    editor.on("blur", close)
    return () => void editor.off("blur", close)
  }, [editor, isOpen])

  // Focus stays in the text, so the text area tells screen readers about the menu.
  React.useEffect(() => {
    if (!isOpen || editor.isDestroyed) return
    const textbox = editor.view.dom
    textbox.setAttribute("aria-controls", id)
    textbox.setAttribute("aria-autocomplete", "list")
    if (activeId) textbox.setAttribute("aria-activedescendant", activeId)
    else textbox.removeAttribute("aria-activedescendant")
    return () => {
      for (const name of ["aria-controls", "aria-autocomplete", "aria-activedescendant"]) {
        textbox.removeAttribute(name)
      }
    }
  }, [editor, id, isOpen, activeId])

  React.useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: "nearest" })
  }, [activeId])

  function dismiss() {
    if (controller.menu && !editor.isDestroyed) exitSuggestion(editor.view, controller.menu.key)
  }

  async function select(option: SuggestionOption | undefined) {
    if (!menu || !option) return
    setSelecting(true)
    try {
      await option.select(editor, menu.range)
    } catch {
      setResults((results) => results && { ...results, options: [], failed: true })
    } finally {
      setSelecting(false)
    }
  }

  function onKeyDown(event: KeyboardEvent): boolean {
    switch (event.key) {
      case "Escape":
        // The suggestion plugin closes the menu. A dialog around the editor stays open.
        event.stopPropagation()
        return true
      case "ArrowDown":
      case "ArrowUp":
        if (busy || !options.length) return false
        setActive((active + (event.key === "ArrowDown" ? 1 : options.length - 1)) % options.length)
        return true
      case "Enter":
      case "Tab":
        if (event.shiftKey) return false
        // Enter while the list loads must not send a half-typed mention.
        if (busy) return event.key === "Enter"
        if (!options.length) return false
        void select(options[active])
        return true
      default:
        return false
    }
  }

  return (
    <>
      <Popover
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) dismiss()
        }}
      >
        <PopoverContent
          role="presentation"
          align="start"
          anchor={menu && { getBoundingClientRect: () => menu.rect() ?? new DOMRect() }}
          initialFocus={false}
          finalFocus={false}
          className="max-h-64 w-64 gap-0 overflow-y-auto p-1"
          // Keeps focus in the text.
          onMouseDown={(event) => event.preventDefault()}
        >
          <div role="listbox" id={id} aria-label={source?.label} aria-busy={busy}>
            {!busy &&
              options.map((option, i) => (
                <div
                  key={option.key}
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  data-slot="editor-suggestion"
                  className={cn(
                    "flex cursor-default items-center gap-2 rounded-md px-2 py-1 select-none aria-selected:bg-accent aria-selected:text-accent-foreground",
                    size === "touch" && "min-h-11",
                  )}
                  onMouseMove={() => setActive(i)}
                  onClick={() => void select(option)}
                >
                  {option.content}
                </div>
              ))}
          </div>
          {(busy || !options.length) && (
            <div className="flex items-center gap-2 px-2 py-1 text-muted-foreground">
              {busy ? <Spinner /> : current?.failed ? "Something went wrong" : "No results"}
            </div>
          )}
        </PopoverContent>
      </Popover>
      <span role="status" className="sr-only">
        {isOpen && !busy && (current?.failed ? "Something went wrong" : `${options.length} results`)}
      </span>
    </>
  )
})
