const macKeys: Readonly<Record<string, string>> = { Mod: "⌘", Shift: "⇧", Alt: "⌥" }

/** `Mod-Shift-S` as the person's keyboard names it. */
export function formatShortcut(shortcut: string): string {
  const isMac = typeof navigator !== "undefined" && /Mac|iP(hone|ad|od)/.test(navigator.platform)
  const keys = shortcut.split("-")
  return isMac
    ? keys.map((key) => macKeys[key] ?? key).join("")
    : keys.map((key) => (key === "Mod" ? "Ctrl" : key)).join("+")
}
