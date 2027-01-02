import type { Profile, RichText } from "@shadalaya/rich-text"

/*
 * The messages between an app and this page, each a JSON string. README.md
 * describes them for people who write the other side. Installed apps keep
 * sending what they were built with, so only add to these, and ignore what is
 * not known.
 */

export type Init = {
  type: "init"
  value?: RichText | null
  /** Defaults to `comment`. */
  profile?: Profile
  placeholder?: string
  label?: string
  maxLength?: number
  readOnly?: boolean
  autoFocus?: boolean
  submitOnEnter?: boolean
  theme?: "light" | "dark"
  /** What can be mentioned. The app answers a `search` for each. */
  mentions?: { kind: string; trigger: string }[]
  /** An address with `{fileId}` in it, to show images. */
  fileUrl?: string
}

export type ToEditor =
  | Init
  | { type: "setValue"; value: RichText | null }
  | { type: "setTheme"; theme: "light" | "dark" }
  | { type: "focus" }
  | { type: "blur" }
  | { type: "results"; requestId: number; items: { id: string; label: string; detail?: string }[] }

export type FromEditor =
  | { type: "ready"; version: 1 }
  | { type: "change"; value: RichText; isEmpty: boolean }
  | { type: "submit"; value: RichText }
  | { type: "height"; height: number }
  | { type: "search"; requestId: number; kind: string; query: string }
  | { type: "openLink"; url: string }
  | { type: "error"; message: string }

type Port = { postMessage: (message: string) => void }

declare global {
  interface Window {
    /** Added by Android's `addJavascriptInterface` or `addWebMessageListener`, and by Flutter. */
    EditorBridge?: Port
    /** Added by iOS for `userContentController.add(_, name: "EditorBridge")`. */
    webkit?: { messageHandlers?: { EditorBridge?: Port } }
    /** What the app calls, with a message or its JSON. */
    receiveFromApp?: (message: ToEditor | string) => void
  }
}

export function send(message: FromEditor): void {
  const port = window.EditorBridge ?? window.webkit?.messageHandlers?.EditorBridge
  if (port) port.postMessage(JSON.stringify(message))
  else console.info("to app", message)
}
