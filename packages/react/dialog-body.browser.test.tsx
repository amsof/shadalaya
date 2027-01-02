import type { ReactNode } from "react"
import { describe, expect, it } from "vitest"
import { page } from "vitest/browser"
import { render } from "vitest-browser-react"
import "./browser-test.css"
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./src/index.js"

const lines = (count: number) => Array.from({ length: count }, (_, index) => <p key={index}>Line {index}</p>)

function parts(count: number) {
  return (
    <>
      <DialogHeader>
        <DialogTitle>Title</DialogTitle>
      </DialogHeader>
      <DialogBody data-testid="body">{lines(count)}</DialogBody>
      <DialogFooter>
        <Button>Save</Button>
      </DialogFooter>
    </>
  )
}

const dialog = (children: ReactNode) => (
  <Dialog defaultOpen>
    <DialogContent>{children}</DialogContent>
  </Dialog>
)

const alertDialog = (count: number) => (
  <AlertDialog defaultOpen>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Title</AlertDialogTitle>
      </AlertDialogHeader>
      <AlertDialogBody data-testid="body">{lines(count)}</AlertDialogBody>
      <AlertDialogFooter>
        <AlertDialogCancel>Save</AlertDialogCancel>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
)

const save = () => page.getByRole("button", { name: "Save" })
const title = () => page.getByRole("heading", { name: "Title" })

/** Opens the dialog and waits until its first control has focus, which can scroll it. */
async function open(tree: ReactNode) {
  await render(tree)
  await expect.element(save()).toHaveFocus()

  const body = page.getByTestId("body").element()
  const popup = body.closest("[role=dialog], [role=alertdialog]")!
  return { body, popup }
}

const scrolls = (element: Element) => element.scrollHeight > element.clientHeight

describe.each([
  ["DialogBody", () => dialog(parts(60)), () => dialog(parts(1))],
  ["DialogBody in a form", () => dialog(<form className="grid gap-9">{parts(60)}</form>), () => dialog(<form>{parts(1)}</form>)],
  ["AlertDialogBody", () => alertDialog(60), () => alertDialog(1)],
])("%s", (_, tall, short) => {
  it("scrolls alone when the dialog is taller than the screen", async () => {
    await page.viewport(1280, 720)
    const { body, popup } = await open(tall())

    expect(scrolls(body)).toBe(true)
    expect(scrolls(popup)).toBe(false)
    // Focus on a footer button must not scroll the start of the text away.
    expect(body.scrollTop).toBe(0)

    body.scrollTop = body.scrollHeight
    await expect.element(title()).toBeInViewport({ ratio: 1 })
    await expect.element(save()).toBeInViewport({ ratio: 1 })
    await expect.element(page.getByText("Line 59")).toBeInViewport({ ratio: 1 })
  })

  it("does not scroll when everything fits", async () => {
    await page.viewport(1280, 720)
    const { body, popup } = await open(short())

    expect(scrolls(body)).toBe(false)
    expect(scrolls(popup)).toBe(false)
  })

  it("scrolls the whole popup on a very short screen", async () => {
    await page.viewport(640, 256)
    const { body, popup } = await open(tall())

    expect(scrolls(body)).toBe(false)
    expect(scrolls(popup)).toBe(true)
  })
})
