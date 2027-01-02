import { createRichText, parseRichText, type RichText, type RichTextNode } from "@shadalaya/rich-text"
import { beforeEach, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { DocumentEditor } from "./src/index.js"

const textbox = () => page.getByRole("textbox", { name: "Page" })
const saved = vi.fn<(value: RichText) => void>()
const blocks = () => saved.mock.lastCall?.[0].doc.content
const isValid = () => parseRichText(saved.mock.lastCall![0], { strict: true }).ok
/** The saved table as text, with header cells in capitals. */
const cells = () =>
  blocks()?.[0]?.content?.map((row) =>
    row.content!.map((cell) => {
      const text = cell.content![0]!.content?.[0]?.text ?? ""
      return cell.type === "tableHeader" ? text.toUpperCase() : text
    }),
  )

beforeEach(() => saved.mockClear())

const Page = ({ start = [] }: { start?: RichTextNode[] }) => (
  <DocumentEditor
    aria-label="Page"
    defaultValue={createRichText({ type: "doc", content: start }, "document")}
    onValueChange={saved}
  />
)

async function choose(item: string) {
  await userEvent.click(page.getByRole("button", { name: "Table", exact: true }))
  await userEvent.click(page.getByRole("menuitem", { name: item, exact: true }))
  await expect.element(textbox()).toHaveFocus()
}

it("inserts a table from the slash menu and fills it with Tab", async () => {
  await render(<Page />)
  await userEvent.click(textbox())
  await userEvent.keyboard("/table")
  await expect.element(page.getByRole("option", { name: "Table" })).toBeVisible()
  await userEvent.keyboard("{Enter}a{Tab}b{Tab}c{Tab}d")

  await expect.poll(cells).toEqual([["A", "B", "C"], ["d", "", ""], ["", "", ""]])
  // A line to go on below it.
  expect(blocks()?.[1]).toEqual({ type: "paragraph" })
  expect(isValid()).toBe(true)
})

it("changes rows and columns from the toolbar", async () => {
  await render(<Page />)
  await userEvent.click(textbox())
  await choose("Table")
  await userEvent.keyboard("a{Tab}b{Tab}c{Tab}d")

  await choose("Add row above")
  expect(cells()).toEqual([["A", "B", "C"], ["", "", ""], ["d", "", ""], ["", "", ""]])
  await choose("Add column after")
  expect(cells()![2]).toEqual(["d", "", "", ""])
  await choose("Delete column")
  await choose("Delete row")
  expect(cells()).toEqual([["", "B", "C"], ["", "", ""], ["", "", ""]])
  await choose("Header row")
  expect(blocks()?.[0]?.content?.[0]?.content?.[0]?.type).toBe("tableCell")
  expect(isValid()).toBe(true)
  await choose("Delete table")
  expect(blocks()).toEqual([{ type: "paragraph" }])
})

it("keeps the cells of a pasted table, and only what the format saves of them", async () => {
  await render(<Page />)
  await userEvent.click(textbox())
  const clipboardData = new DataTransfer()
  clipboardData.setData(
    "text/html",
    `<table><tr><th colspan="2" style="text-align:right" colwidth="90">Gate</th></tr><tr></tr><tr><td rowspan="2">A</td><td>1</td></tr><tr><td>2</td></tr></table>`,
  )
  textbox().element().dispatchEvent(new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }))

  await expect.poll(() => blocks()?.[0]?.content?.[0]?.content?.[0]?.attrs).toEqual({ colspan: 2 })
  expect(isValid()).toBe(true)
  expect(document.querySelector("th")!.style.textAlign).toBe("")
})
