import { createRichText, getMentions, type RichText } from "@shadalaya/rich-text"
import { Dialog, DialogContent, DialogTitle } from "@shadalaya/react/dialog"
import * as React from "react"
import { beforeEach, expect, it, vi } from "vitest"
import { cdp, page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { defineMention, MentionInput, type MentionInputProps, type MentionSearch } from "./src/index.js"

type User = { uid: string; name: string }
const users: User[] = [
  { uid: "u_1", name: "Ada Lovelace" },
  { uid: "u_2", name: "Grace Hopper" },
  { uid: "u_3", name: "José Silva" },
]
const search = vi.fn<(search: MentionSearch) => User[] | Promise<User[]>>()
const people = defineMention<User>({
  kind: "user",
  trigger: "@",
  items: search,
  debounce: 0,
  toMention: (user) => ({ id: user.uid, label: user.name }),
  renderItem: (user) => <b>{user.name}</b>,
  renderMention: (mention) => <i data-testid="chip">{mention.label}</i>,
})
const tags = defineMention({
  kind: "tag",
  trigger: "#",
  items: [
    { id: "t_1", label: "safety" },
    { id: "t_2", label: "gate" },
  ],
})

const textbox = () => page.getByRole("textbox")
const option = (name: string) => page.getByRole("option", { name })
const menu = () => page.getByRole("listbox")
const saved = vi.fn<(value: RichText) => void>()
const last = () => saved.mock.lastCall![0]

function Input(props: Partial<MentionInputProps>) {
  const [value, setValue] = React.useState<RichText | null>(null)
  return (
    <MentionInput
      aria-label="Message"
      mentions={[people, tags]}
      value={value}
      onValueChange={(next) => {
        saved(next)
        setValue(next)
      }}
      {...props}
    />
  )
}

beforeEach(() => {
  saved.mockClear()
  search.mockReset()
  search.mockImplementation(async ({ query }) =>
    users.filter((user) => user.name.toLowerCase().includes(query.toLowerCase())),
  )
})

it("picks from a search and from a list in one field, by keyboard", async () => {
  await render(<Input />)
  await userEvent.click(textbox())
  await userEvent.keyboard("Hi @gr")
  await expect.element(option("Grace Hopper")).toBeVisible()
  await userEvent.keyboard("{Enter}see #")
  await expect.element(option("gate")).toBeVisible()
  await userEvent.keyboard("{ArrowDown}{Tab}ok")

  expect(last().text).toBe("Hi @Grace Hopper see #gate ok")
  expect(getMentions(last())).toEqual([
    { kind: "user", id: "u_2", label: "Grace Hopper" },
    { kind: "tag", id: "t_2", label: "gate" },
  ])
  await expect.element(page.getByTestId("chip")).toHaveTextContent("Grace Hopper")
})

it("opens at the text cursor, keeps focus in the text, and picks by mouse", async () => {
  await render(<Input />)
  await userEvent.click(textbox())
  await userEvent.keyboard("A longer line before @a")
  await expect.element(option("Ada Lovelace")).toBeVisible()

  const field = textbox().element().getBoundingClientRect()
  const trigger = document.querySelector(".suggestion")!.getBoundingClientRect()
  const popup = document.querySelector("[data-slot=popover-content]")!
  // The popup animates from a smaller size.
  await Promise.all(popup.getAnimations().map((animation) => animation.finished))
  expect(trigger.left).toBeGreaterThan(field.left + 50)
  expect(Math.abs(popup.getBoundingClientRect().left - trigger.left)).toBeLessThan(2)
  expect(popup.getBoundingClientRect().top).toBeGreaterThanOrEqual(trigger.bottom)

  await userEvent.click(option("Ada Lovelace"))
  await expect.element(textbox()).toHaveFocus()
  expect(last().text).toBe("A longer line before @Ada Lovelace")
})

it("tells screen readers which option is active", async () => {
  await render(<Input />)
  await userEvent.click(textbox())
  await userEvent.keyboard("#")
  await expect.element(option("safety")).toHaveAttribute("aria-selected", "true")
  await userEvent.keyboard("{ArrowDown}")

  await expect.element(option("gate")).toHaveAttribute("aria-selected", "true")
  await expect.element(textbox()).toHaveAttribute("aria-activedescendant", option("gate").element().id)
  await expect.element(page.getByRole("status").filter({ hasText: "2 results" })).toBeInTheDocument()

  await userEvent.keyboard("{Escape}")
  await expect.element(textbox()).not.toHaveAttribute("aria-activedescendant")
})

it("cancels an outdated search and never shows or picks its results", async () => {
  const answers = new Map<string, (users: User[]) => void>()
  const signals = new Map<string, AbortSignal>()
  search.mockImplementation(({ query, signal }) => {
    signals.set(query, signal)
    return new Promise((resolve) => answers.set(query, resolve))
  })
  await render(<Input />)
  await userEvent.click(textbox())
  await userEvent.keyboard("@")
  await expect.poll(() => answers.has("")).toBe(true)
  await userEvent.keyboard("g")
  await expect.poll(() => answers.has("g")).toBe(true)

  expect(signals.get("")!.aborted).toBe(true)
  answers.get("")!(users)
  // Nothing to pick yet, and Enter must not add a line or submit.
  await userEvent.keyboard("{Enter}")
  expect(last().text).toBe("@g")
  await expect.element(menu()).toHaveAttribute("aria-busy", "true")

  answers.get("g")!([users[1]!])
  await expect.element(option("Grace Hopper")).toBeVisible()
  expect(page.getByRole("option").elements()).toHaveLength(1)
})

it("does not show the results of one trigger under another", async () => {
  await render(<Input />)
  await userEvent.click(textbox())
  await userEvent.keyboard("@")
  await expect.element(option("Ada Lovelace")).toBeVisible()
  await userEvent.keyboard("{Backspace}#")

  await expect.element(option("safety")).toBeVisible()
  await expect.element(option("Ada Lovelace")).not.toBeInTheDocument()
})

it("says when nothing was found or the search failed, and recovers", async () => {
  await render(<Input />)
  await userEvent.click(textbox())
  await userEvent.keyboard("@zzz")
  await expect.element(page.getByText("No results", { exact: true })).toBeVisible()

  search.mockRejectedValueOnce(new Error("offline"))
  await userEvent.keyboard("{Backspace}")
  await expect.element(page.getByText("Something went wrong").first()).toBeVisible()

  await userEvent.keyboard("{Backspace}{Backspace}a")
  await expect.element(option("Ada Lovelace")).toBeVisible()
})

it("finds names without their accents", async () => {
  const local = defineMention<User>({
    kind: "user",
    trigger: "@",
    items: users,
    toMention: (user) => ({ id: user.uid, label: user.name }),
  })
  await render(<Input mentions={[local]} />)
  await userEvent.click(textbox())
  await userEvent.keyboard("@jose")
  await expect.element(option("José Silva")).toBeVisible()
})

it("creates a tag, and inserts what the app saved", async () => {
  const onCreate = vi.fn(async (label: string) => ({ id: "t_new", label: label.toUpperCase() }))
  await render(<Input mentions={[{ ...tags, onCreate }]} />)
  await userEvent.click(textbox())
  await userEvent.keyboard("#gate")
  await expect.element(option("gate")).toBeVisible()
  expect(page.getByRole("option").elements()).toHaveLength(1)

  await userEvent.keyboard("way")
  await expect.element(option("Create #gateway")).toBeVisible()
  await userEvent.keyboard("{Enter}")

  await expect.poll(() => getMentions(last())).toEqual([{ kind: "tag", id: "t_new", label: "GATEWAY" }])
  expect(onCreate).toHaveBeenCalledExactlyOnceWith("gateway")
})

it("removes a mention with one Backspace", async () => {
  const mention = { type: "mention", attrs: { kind: "user", id: "u_1", label: "Ada" } }
  const value = createRichText({ type: "doc", content: [{ type: "paragraph", content: [mention] }] }, "plain")
  await render(
    <MentionInput aria-label="Message" mentions={[people]} defaultValue={value} onValueChange={saved} />,
  )
  await userEvent.click(textbox())
  await userEvent.keyboard("{End}{Backspace}")
  expect(last().text).toBe("")
})

it("picks with Enter before a chat box submits", async () => {
  const onSubmit = vi.fn()
  await render(<Input onSubmit={onSubmit} submitOnEnter />)
  await userEvent.click(textbox())
  await userEvent.keyboard("#sa")
  await expect.element(option("safety")).toBeVisible()
  await userEvent.keyboard("{Enter}")
  expect(onSubmit).not.toHaveBeenCalled()

  await userEvent.keyboard("{Enter}")
  expect(onSubmit).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ text: "#safety" }))
})

it("closes on Escape without closing the dialog around it", async () => {
  await render(
    <Dialog defaultOpen>
      <DialogContent>
        <DialogTitle>Note</DialogTitle>
        <Input />
      </DialogContent>
    </Dialog>,
  )
  await userEvent.click(textbox())
  await userEvent.keyboard("#")
  await expect.element(option("safety")).toBeVisible()
  await userEvent.click(option("gate"))
  await userEvent.keyboard("#")
  await expect.element(option("safety")).toBeVisible()

  await userEvent.keyboard("{Escape}")
  await expect.element(menu()).not.toBeInTheDocument()
  await expect.element(textbox()).toBeVisible()

  await userEvent.keyboard("{Escape}")
  await expect.element(textbox()).not.toBeInTheDocument()
})

it("does not pick while a Japanese or Chinese keyboard is composing", async () => {
  const names = [{ id: "u_9", label: "日本" }]
  await render(<Input mentions={[defineMention({ kind: "user", trigger: "@", items: names })]} />)
  await userEvent.click(textbox())
  await userEvent.keyboard("@")
  await expect.element(option("日本")).toBeVisible()

  const session = cdp() as unknown as { send: (method: string, params: object) => Promise<void> }
  await session.send("Input.imeSetComposition", { text: "日", selectionStart: 1, selectionEnd: 1 })
  const enter = { key: "Enter", code: "Enter", windowsVirtualKeyCode: 229 }
  await session.send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...enter })
  await session.send("Input.dispatchKeyEvent", { type: "keyUp", ...enter })
  expect(getMentions(last())).toEqual([])

  await session.send("Input.insertText", { text: "日本" })
  await expect.element(option("日本")).toBeVisible()
  // ProseMirror ignores keys for a moment after composing, because Safari sends a late Enter.
  await new Promise((resolve) => setTimeout(resolve, 600))
  await userEvent.keyboard("{Enter}")
  expect(getMentions(last())).toEqual([{ kind: "user", id: "u_9", label: "日本" }])
})

it("shows a mention nobody here defined", async () => {
  const mention = { type: "mention", attrs: { kind: "ticket", id: "9", label: "T-9" } }
  const value = createRichText({ type: "doc", content: [{ type: "paragraph", content: [mention] }] }, "plain")
  await render(<MentionInput aria-label="Message" defaultValue={value} />)
  await expect.element(page.getByText("T-9")).toBeVisible()
})
