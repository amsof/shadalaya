import {
  CommentEditor,
  defineMention,
  DocumentEditor,
  isEmpty,
  MentionInput,
  type MentionValue,
  type RichText,
} from "@shadalaya/react-editor"
import { parseRichText } from "@shadalaya/rich-text"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { send, type Init, type ToEditor } from "./bridge"

const editors = { plain: MentionInput, comment: CommentEditor, document: DocumentEditor }

type Found = MentionValue & { detail?: string }

const searches = new Map<number, (items: Found[]) => void>()
let nextRequest = 0

/** Asks the app, which answers with `results`. An answer that nobody waits for is ignored. */
function search(kind: string, query: string, signal: AbortSignal): Promise<Found[]> {
  const requestId = nextRequest++
  return new Promise((resolve, reject) => {
    searches.set(requestId, resolve)
    signal.addEventListener("abort", () => {
      searches.delete(requestId)
      reject(signal.reason)
    })
    send({ type: "search", requestId, kind, query })
  })
}

/** Throws instead of showing an empty field, which people would fill in and save over what is there. */
function read(value: unknown): RichText | null {
  if (value == null) return null
  const result = parseRichText(value)
  if (result.ok) return result.value
  const [issue] = result.issues
  throw new Error(`The value is not valid at ${issue?.path}: ${issue?.message}`)
}

export function App() {
  const [init, setInit] = useState<Init | null>(null)
  const [value, setValue] = useState<RichText | null>(null)
  // A new `init` is a new field, even when it is the same.
  const [key, setKey] = useState(0)
  const editor = useRef<{ commands: { focus: () => void; blur: () => void } } | null>(null)

  const receive = useCallback((input: ToEditor | string) => {
    const message: ToEditor = typeof input === "string" ? JSON.parse(input) : input
    switch (message.type) {
      case "init":
        setValue(read(message.value))
        setTheme(message.theme)
        setInit(message)
        setKey((key) => key + 1)
        return
      case "setValue":
        return setValue(read(message.value))
      case "setTheme":
        return setTheme(message.theme)
      case "focus":
        return void editor.current?.commands.focus()
      case "blur":
        return void editor.current?.commands.blur()
      case "results":
        searches.get(message.requestId)?.(message.items)
        searches.delete(message.requestId)
    }
  }, [])

  useEffect(() => {
    window.receiveFromApp = (message) => {
      try {
        receive(message)
      } catch (error) {
        send({ type: "error", message: String(error) })
      }
    }
    send({ type: "ready", version: 1 })

    const resize = new ResizeObserver(() =>
      send({ type: "height", height: Math.ceil(document.body.getBoundingClientRect().height) }),
    )
    resize.observe(document.body)
    // The page must stay. The app decides how to open a link.
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.("a[href]")
      if (!link) return
      event.preventDefault()
      if (!link.closest("[contenteditable=true]")) send({ type: "openLink", url: (link as HTMLAnchorElement).href })
    }
    document.addEventListener("click", onClick)
    return () => {
      delete window.receiveFromApp
      resize.disconnect()
      document.removeEventListener("click", onClick)
    }
  }, [receive])

  const mentions = useMemo(
    () =>
      (init?.mentions ?? []).map(({ kind, trigger }) =>
        defineMention({
          kind,
          trigger,
          items: ({ query, signal }) => search(kind, query, signal),
          renderItem: ({ label, detail }) => (
            <span className="flex min-w-0 flex-col">
              <span className="truncate">{label}</span>
              {detail && <span className="truncate text-xs text-muted-foreground">{detail}</span>}
            </span>
          ),
        }),
      ),
    [init],
  )

  if (!init) return null
  const { profile = "comment", label = "Text", fileUrl } = init
  const Editor = editors[profile] ?? DocumentEditor
  return (
    <Editor
      key={key}
      editorRef={editor as never}
      size="touch"
      aria-label={label}
      className="rounded-none border-0 has-[[data-slot=editor-textbox]:focus-visible]:ring-0"
      value={value}
      onValueChange={(value) => {
        setValue(value)
        send({ type: "change", value, isEmpty: isEmpty(value) })
      }}
      onSubmit={(value) => send({ type: "submit", value })}
      mentions={mentions}
      placeholder={init.placeholder}
      maxLength={init.maxLength}
      readOnly={init.readOnly}
      autoFocus={init.autoFocus}
      submitOnEnter={init.submitOnEnter}
      fileUrl={fileUrl ? (fileId) => fileUrl.replace("{fileId}", () => encodeURIComponent(fileId)) : undefined}
    />
  )
}

function setTheme(theme: "light" | "dark" = "light") {
  document.documentElement.dataset.theme = theme
}
