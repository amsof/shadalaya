import { createRichText, parseRichText, type RichText, type RichTextNode } from "@shadalaya/rich-text"
import { beforeEach, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { DocumentEditor, type DocumentEditorProps, type UploadFile } from "./src/index.js"

const textbox = () => page.getByRole("textbox", { name: "Page" })
const button = (name: string) => page.getByRole("button", { name, exact: true })
const saved = vi.fn<(value: RichText) => void>()
const uploading = vi.fn<(uploading: boolean) => void>()
const upload = vi.fn<UploadFile>()
const blocks = () => saved.mock.lastCall?.[0].doc.content
const p = (text: string): RichTextNode => ({ type: "paragraph", content: [{ type: "text", text }] })
const image = (attrs: object) => ({ type: "image", attrs: { fileId: "f_1", ...attrs } })

let png: File
beforeEach(async () => {
  for (const mock of [saved, uploading, upload]) mock.mockReset()
  upload.mockResolvedValue({ fileId: "f_1" })
  const canvas = new OffscreenCanvas(30, 20)
  canvas.getContext("2d")!.fillRect(0, 0, 30, 20)
  png = new File([await canvas.convertToBlob()], "gate.png", { type: "image/png" })
})

function Page({ start = [p("Before")], ...props }: DocumentEditorProps & { start?: RichTextNode[] }) {
  return (
    <DocumentEditor
      aria-label="Page"
      defaultValue={createRichText({ type: "doc", content: start }, "document")}
      onValueChange={saved}
      onUploadingChange={uploading}
      uploadFile={upload}
      fileUrl={(id) => `data:image/gif;base64,R0lGODlhAQABAAAAACw=#${id}`}
      {...props}
    />
  )
}

function paste(file: File, text = "") {
  const clipboardData = new DataTransfer()
  clipboardData.items.add(file)
  if (text) clipboardData.setData("text/plain", text)
  textbox().element().dispatchEvent(new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }))
}

it("uploads a picked file, and saves its id and size", async () => {
  await render(<Page />)
  await userEvent.click(textbox())
  await expect.element(button("Image")).toBeEnabled()
  await userEvent.upload(page.elementLocator(document.querySelector("input[type=file]")!), png)

  await expect.poll(blocks).toEqual([p("Before"), image({ width: 30, height: 20 })])
  expect(document.querySelector("img")!.src).toContain("#f_1")
  expect(uploading.mock.calls).toEqual([[true], [false]])
  expect(parseRichText(saved.mock.lastCall![0], { strict: true }).ok).toBe(true)
})

it("does not save an upload before it is there, and can cancel it", async () => {
  let signal: AbortSignal | undefined
  upload.mockImplementation((_, aborted) => {
    signal = aborted
    return new Promise(() => {})
  })
  const submit = vi.fn()
  await render(<Page onSubmit={submit} />)
  await userEvent.click(textbox())
  paste(png)
  await expect.element(page.getByText("Uploading gate.png…")).toBeVisible()
  await userEvent.keyboard("X{ControlOrMeta>}{Enter}{/ControlOrMeta}")
  expect(blocks()).toEqual([p("BeforeX")])
  expect(submit).not.toHaveBeenCalled()

  await userEvent.click(button("Cancel"))
  expect(signal?.aborted).toBe(true)
  await expect.element(page.getByText("Uploading gate.png…")).not.toBeInTheDocument()
  await userEvent.keyboard("{ControlOrMeta>}{Enter}{/ControlOrMeta}")
  expect(submit).toHaveBeenCalledOnce()
})

it("offers to try a failed upload again", async () => {
  upload.mockRejectedValueOnce(new Error("offline"))
  await render(<Page />)
  await userEvent.click(textbox())
  paste(png)
  await expect.element(page.getByRole("alert")).toHaveTextContent("Could not upload gate.png")
  expect(uploading.mock.lastCall).toEqual([false])

  await userEvent.click(button("Try again"))
  await expect.poll(() => blocks()?.length).toBe(2)
})

it("stops uploads when the editor goes away", async () => {
  let signal: AbortSignal | undefined
  upload.mockImplementation((_, aborted) => {
    signal = aborted
    return new Promise(() => {})
  })
  const { unmount } = await render(<Page />)
  await userEvent.click(textbox())
  paste(png)
  await expect.poll(() => signal).toBeDefined()
  await unmount()
  await expect.poll(() => signal?.aborted).toBe(true)
})

it("pastes the text, not the picture, of copied cells", async () => {
  await render(<Page start={[]} />)
  await userEvent.click(textbox())
  paste(png, "cells")
  await expect.poll(blocks).toEqual([p("cells")])
  expect(upload).not.toHaveBeenCalled()
})

it("describes and removes an image by keyboard", async () => {
  await render(<Page start={[p("Before"), image({})]} />)
  await userEvent.click(textbox().getByText("Before"))
  await userEvent.keyboard("{End}{ArrowRight}{Enter}")
  const description = page.getByRole("textbox", { name: "Image description" })
  await expect.element(description).toHaveFocus()
  await userEvent.keyboard("Gate 4{Enter}")
  expect(blocks()).toEqual([p("Before"), image({ alt: "Gate 4" })])
  await expect.element(textbox()).toHaveFocus()

  await userEvent.keyboard("{Backspace}")
  expect(blocks()).toEqual([p("Before")])
})

it("shows saved images but adds none without uploadFile", async () => {
  await render(<Page start={[image({ alt: "Gate" })]} uploadFile={undefined} />)
  await expect.element(page.getByRole("img", { name: "Gate" })).toBeInTheDocument()
  await expect.element(button("Image")).not.toBeInTheDocument()
  await userEvent.click(page.getByRole("img", { name: "Gate" }))
  await expect.element(page.getByRole("textbox", { name: "Image description" })).toHaveValue("Gate")
})
