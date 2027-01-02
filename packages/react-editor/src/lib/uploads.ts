import type { Editor } from "@tiptap/core"
import { Plugin, PluginKey, type EditorState } from "@tiptap/pm/state"
import { insertPoint } from "@tiptap/pm/transform"
import { Decoration, DecorationSet, type EditorView } from "@tiptap/pm/view"

/** Saves a file and returns its id, which is all a document keeps. The signal is aborted when nobody waits for it. */
export type UploadFile = (file: File, signal: AbortSignal) => Promise<{ fileId: string }>

declare module "@tiptap/core" {
  interface EditorEvents {
    /** Whether any file is being uploaded. */
    uploading: boolean
  }
}

type Upload = { id: number; file: File; abort: AbortController; failed: boolean }
type Change = { add?: { upload: Upload; pos: number }; update?: Upload; remove?: number }

const key = new PluginKey<DecorationSet>("uploads")
const isImage = (file: File) => file.type.startsWith("image/")
let nextId = 0

/**
 * Shows each upload as a decoration, not as content, so that a document saved
 * in the meantime never holds a file that is not there.
 */
export function uploadsPlugin(editor: Editor, uploadFile: () => UploadFile | undefined): Plugin {
  const draw = (upload: Upload, pos: number) =>
    Decoration.widget(pos, () => element(editor, upload, uploadFile), {
      id: upload.id,
      upload,
      key: `${upload.id}-${upload.failed}`,
      side: -1,
      ignoreSelection: true,
      stopEvent: () => true,
    })

  return new Plugin<DecorationSet>({
    key,
    state: {
      init: () => DecorationSet.empty,
      apply(tr, previous) {
        const set = previous.map(tr.mapping, tr.doc)
        const change = tr.getMeta(key) as Change | undefined
        if (!change) return set
        if (change.add) return set.add(tr.doc, [draw(change.add.upload, change.add.pos)])
        const old = set.find(undefined, undefined, ({ id }) => id === (change.update?.id ?? change.remove))
        const kept = set.remove(old)
        return change.update && old[0] ? kept.add(tr.doc, [draw(change.update, old[0].from)]) : kept
      },
    },
    props: {
      decorations: (state) => key.getState(state),
      handlePaste(view, event) {
        // Spreadsheets and word processors add a picture of the text that is copied. The text is what is meant.
        if (event.clipboardData?.getData("text/plain").trim()) return false
        return take(view, event.clipboardData?.files)
      },
      handleDrop(view, event, _slice, moved) {
        if (moved) return false
        const at = view.posAtCoords({ left: event.clientX, top: event.clientY })
        return take(view, event.dataTransfer?.files, at?.pos)
      },
    },
    view: () => {
      let wasUploading = false
      return {
        update(view) {
          const uploading = isUploading(view.state)
          if (uploading !== wasUploading) editor.emit("uploading", (wasUploading = uploading))
        },
        destroy() {
          for (const { spec } of key.getState(editor.state)?.find() ?? []) spec.upload.abort.abort()
        },
      }
    },
  })

  function take(view: EditorView, files: FileList | undefined, pos?: number): boolean {
    const images = [...(files ?? [])].filter(isImage)
    if (!images.length || !view.editable || !uploadFile()) return false
    uploadImages(editor, images, uploadFile, pos)
    return true
  }
}

function isUploading(state: EditorState): boolean {
  return Boolean(key.getState(state)?.find(undefined, undefined, ({ upload }) => !upload.failed).length)
}

export function uploadImages(
  editor: Editor,
  files: readonly File[],
  uploadFile: () => UploadFile | undefined,
  at = editor.state.selection.from,
): void {
  const pos = placeFor(editor, at)
  for (const file of files) {
    const upload: Upload = { id: nextId++, file, abort: new AbortController(), failed: false }
    change(editor, { add: { upload, pos } })
    void run(editor, upload, uploadFile)
  }
}

/** The nearest place for an image: here, after this block, or at the end. */
function placeFor({ state: { doc, schema } }: Editor, pos: number): number {
  const type = schema.nodes.image!
  const $pos = doc.resolve(pos)
  return (
    insertPoint(doc, pos, type) ??
    insertPoint(doc, $pos.depth ? $pos.after() : pos, type) ??
    doc.content.size
  )
}

async function run(editor: Editor, upload: Upload, uploadFile: () => UploadFile | undefined): Promise<void> {
  const { id, file, abort } = upload
  try {
    const [saved, size] = await Promise.all([uploadFile()!(file, abort.signal), imageSize(file)])
    const pos = position(editor, id)
    if (pos === undefined) return
    const image = editor.schema.nodes.image!.create({ fileId: saved.fileId, ...size })
    // The block it was in may have become one that holds no image.
    const target = placeFor(editor, pos)
    editor.view.dispatch(editor.state.tr.insert(target, image).setMeta(key, { remove: id } satisfies Change))
  } catch {
    if (position(editor, id) !== undefined) change(editor, { update: { ...upload, failed: true } })
  }
}

/** Undefined when the upload was cancelled, or the editor or the text around it is gone. */
function position(editor: Editor, id: number): number | undefined {
  if (editor.isDestroyed) return undefined
  return key.getState(editor.state)?.find(undefined, undefined, (spec) => spec.id === id)[0]?.from
}

function change(editor: Editor, change: Change) {
  editor.view.dispatch(editor.state.tr.setMeta(key, change))
}

/** Saved with the image, so that no app has to load it to know how much room it takes. */
async function imageSize(file: File): Promise<{ width?: number; height?: number }> {
  try {
    const bitmap = await createImageBitmap(file)
    const { width, height } = bitmap
    bitmap.close()
    return { width, height }
  } catch {
    return {}
  }
}

function element(editor: Editor, upload: Upload, uploadFile: () => UploadFile | undefined): HTMLElement {
  const { id, file, failed, abort } = upload
  const root = document.createElement("div")
  root.contentEditable = "false"
  root.dataset.slot = "editor-upload"
  root.className =
    "my-2 flex items-center gap-3 rounded-md border border-dashed px-2.5 py-1.5 text-muted-foreground"

  const status = document.createElement("span")
  status.setAttribute("role", failed ? "alert" : "status")
  status.className = failed ? "min-w-0 flex-1 truncate text-destructive" : "min-w-0 flex-1 truncate"
  status.textContent = failed ? `Could not upload ${file.name}` : `Uploading ${file.name}…`
  root.append(status)

  const button = (label: string, onClick: () => void) => {
    const button = document.createElement("button")
    button.type = "button"
    button.className = "font-medium text-foreground underline-offset-4 hover:underline"
    button.textContent = label
    button.onclick = onClick
    root.append(button)
  }
  if (failed) {
    button("Try again", () => {
      const again: Upload = { ...upload, abort: new AbortController(), failed: false }
      change(editor, { update: again })
      void run(editor, again, uploadFile)
    })
  }
  button(failed ? "Remove" : "Cancel", () => {
    abort.abort()
    change(editor, { remove: id })
    editor.commands.focus()
  })
  return root
}
