import { createRichText } from "@shadalaya/rich-text"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { App } from "./src/app"
import type { FromEditor, ToEditor } from "./src/bridge"

const sent: FromEditor[] = []
const last = <Type extends FromEditor["type"]>(type: Type) =>
  [...sent].reverse().find((message): message is Extract<FromEditor, { type: Type }> => message.type === type)
/** As JSON, like an app does. */
const tell = (message: ToEditor) => window.receiveFromApp!(JSON.stringify(message))
const textbox = () => page.getByRole("textbox", { name: "Comment" })
const field = (text: string) =>
  createRichText({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text }] }] }, "comment")

beforeEach(async () => {
  sent.length = 0
  window.EditorBridge = { postMessage: (message) => sent.push(JSON.parse(message)) }
  await render(<App />)
  expect(last("ready")).toEqual({ type: "ready", version: 1 })
})
afterEach(() => {
  delete window.EditorBridge
})

it("edits a value from the app and sends back what to save", async () => {
  tell({ type: "init", label: "Comment", value: field("Hello") })
  await userEvent.click(textbox())
  await userEvent.keyboard("!")
  await expect.poll(() => last("change")).toEqual({ type: "change", value: field("Hello!"), isEmpty: false })
  expect(last("height")!.height).toBeGreaterThan(40)

  tell({ type: "setValue", value: null })
  await expect.element(textbox()).toHaveTextContent("")
  await userEvent.keyboard("New{ControlOrMeta>}{Enter}{/ControlOrMeta}")
  expect(last("submit")?.value.text).toBe("New")
})

it("asks the app whom to mention", async () => {
  tell({ type: "init", label: "Comment", profile: "plain", mentions: [{ kind: "user", trigger: "@" }] })
  await userEvent.click(textbox())
  await userEvent.keyboard("@ad")
  await expect.poll(() => last("search")?.query).toBe("ad")
  const { requestId, kind } = last("search")!
  expect(kind).toBe("user")

  tell({ type: "results", requestId: requestId + 100, items: [{ id: "x", label: "Wrong" }] })
  tell({ type: "results", requestId, items: [{ id: "u_1", label: "Ada", detail: "Planner" }] })
  await userEvent.click(page.getByRole("option", { name: /Ada/ }))
  expect(last("change")?.value.text.trim()).toBe("@Ada")
  expect(last("change")?.value.doc.content?.[0]?.content?.[0]?.attrs).toEqual({ kind: "user", id: "u_1", label: "Ada" })
})

it("reports what it cannot read, and goes on", async () => {
  tell({ type: "init", label: "Comment", value: { v: 1, doc: "broken" } as never })
  expect(last("error")?.message).toContain("not valid")
  // An empty field would invite people to overwrite what is there.
  await expect.element(textbox()).not.toBeInTheDocument()

  tell({ type: "init", label: "Comment", value: field("fine") })
  tell({ type: "setValue", value: {} as never })
  await expect.element(textbox()).toHaveTextContent("fine")
  window.receiveFromApp!("{")
  expect(sent.filter(({ type }) => type === "error")).toHaveLength(3)
  tell({ type: "fromALaterVersion" } as never)
  await expect.element(textbox()).toBeVisible()
})

it("leaves opening a link to the app", async () => {
  const navigated = vi.fn()
  window.addEventListener("beforeunload", navigated)
  tell({ type: "init", label: "Comment", value: field("site") })
  await userEvent.click(textbox())
  await userEvent.keyboard("{ControlOrMeta>}ak{/ControlOrMeta}")
  await userEvent.fill(page.getByRole("textbox", { name: "Link address" }), "example.com")
  await userEvent.keyboard("{Enter}{ArrowLeft}{ControlOrMeta>}k{/ControlOrMeta}")
  await userEvent.click(page.getByRole("button", { name: "Open link" }))
  expect(last("openLink")).toEqual({ type: "openLink", url: "https://example.com/" })
  expect(navigated).not.toHaveBeenCalled()
})
