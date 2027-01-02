"use client"

import { createRichText, isEmpty, normalizeDoc, type Profile, type RichText } from "@shadalaya/rich-text"
import { cn } from "@shadalaya/react/utils/cn"
import { Extension, type AnyExtension, type Editor as TiptapEditor } from "@tiptap/core"
import { Document } from "@tiptap/extension-document"
import { HardBreak } from "@tiptap/extension-hard-break"
import { Paragraph } from "@tiptap/extension-paragraph"
import { Text } from "@tiptap/extension-text"
import { Dropcursor, Gapcursor, Placeholder, UndoRedo } from "@tiptap/extensions"
import { Plugin } from "@tiptap/pm/state"
import { useEditor, useEditorState } from "@tiptap/react"
import { Redo2Icon, Undo2Icon } from "lucide-react"
import * as React from "react"
import { EditorContext, type EditorContextValue } from "../hooks/use-editor-context.js"
import { useLabel } from "../hooks/use-label.js"
import type { AnyMention } from "../mention.js"
import { withRef } from "../utils/with-ref.js"
import { contentStyles } from "./content-styles.js"
import { fromTiptap, toTiptap } from "./document.js"
import { assertInProfile, type EditorCommand, type EditorFeature } from "./feature.js"
import { maxLengthExtension } from "./max-length.js"
import { MentionNode, mentionSource } from "./mentions.js"
import { SuggestionController, SuggestionMenu, suggestionExtension } from "./suggestion-menu.js"
import { unsupportedExtensions } from "./unsupported.js"
import type { UploadFile } from "./uploads.js"

type TextboxProps = {
  id?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean | "true" | "false"
  "aria-required"?: boolean | "true" | "false"
}

export type EditorRootProps = TextboxProps &
  Omit<React.ComponentProps<"div">, keyof TextboxProps | "defaultValue" | "onSubmit"> & {
    /** The saved field. Pass null for an empty one. Setting it from outside replaces the document. */
    value?: RichText | null
    defaultValue?: RichText | null
    onValueChange?: (value: RichText) => void
    /** What this field may hold. Read once, when the editor mounts. */
    profile: Profile
    /** What the editor can do. Read once, when the editor mounts. */
    features: readonly EditorFeature[]
    /** Who and what can be mentioned. The kinds and triggers are read once, the rest may change. */
    mentions?: readonly AnyMention[]
    /** Turns an image's saved file id into a URL. The same function as the viewer's. */
    fileUrl?: (fileId: string) => string
    /** Saves an image and returns its id. Without it, no images can be added. */
    uploadFile?: UploadFile
    /** Called when uploads start and when all have ended, to hold back a save button. */
    onUploadingChange?: (uploading: boolean) => void
    placeholder?: string
    /** Counts the characters of the plain text. Text that is already longer is kept. */
    maxLength?: number
    disabled?: boolean
    readOnly?: boolean
    autoFocus?: boolean
    /** Submits the saved field as JSON in a form, or an empty string when there is no content. */
    name?: string
    /** `touch` gives 44px targets. */
    size?: "default" | "touch"
    /** Called on Cmd/Ctrl+Enter, or on Enter with `submitOnEnter`. */
    onSubmit?: (value: RichText) => void
    /** For a chat box: Enter submits and Shift+Enter starts a new line. */
    submitOnEnter?: boolean
    /** The Tiptap editor, for example to focus it. */
    editorRef?: React.Ref<TiptapEditor | null>
  }

const noMentions: readonly AnyMention[] = []
const empty = { type: "doc" }

const historyCommands = {
  undo: {
    label: "Undo",
    icon: Undo2Icon,
    shortcut: "Mod-Z",
    run: (editor) => editor.chain().focus().undo().run(),
    isEnabled: (editor) => editor.can().undo(),
  },
  redo: {
    label: "Redo",
    icon: Redo2Icon,
    shortcut: "Mod-Shift-Z",
    run: (editor) => editor.chain().focus().redo().run(),
    isEnabled: (editor) => editor.can().redo(),
  },
} satisfies Record<string, EditorCommand>

const placeholderStyles =
  "[&_.is-editor-empty]:before:pointer-events-none [&_.is-editor-empty]:before:float-left [&_.is-editor-empty]:before:h-0 [&_.is-editor-empty]:before:text-muted-foreground [&_.is-editor-empty]:before:content-[attr(data-placeholder)]"

/** An editor with no features of its own, so small editors do not load the others. */
export const EditorRoot = /*#__PURE__*/ withRef(function EditorRoot({
  value,
  defaultValue,
  onValueChange,
  profile: initialProfile,
  features: initialFeatures,
  mentions = noMentions,
  fileUrl,
  uploadFile,
  onUploadingChange,
  placeholder,
  maxLength,
  disabled = false,
  readOnly = false,
  autoFocus = false,
  name,
  size = "default",
  onSubmit,
  submitOnEnter = false,
  editorRef,
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  "aria-required": ariaRequired,
  className,
  children,
  ...props
}: EditorRootProps) {
  const editable = !disabled && !readOnly

  // The extensions outlive a render, so they read the latest props from here.
  const latest = React.useRef({ onValueChange, onSubmit, onUploadingChange, submitOnEnter, placeholder, maxLength })
  React.useLayoutEffect(() => {
    latest.current = { onValueChange, onSubmit, onUploadingChange, submitOnEnter, placeholder, maxLength }
  })

  const uploading = React.useRef(false)

  /** The value the document shows, whether it came in through a prop or went out. */
  const shown = React.useRef(value ?? defaultValue ?? null)

  const [setup] = React.useState(() => {
    assertInProfile(initialFeatures, initialProfile)
    const save = (doc: ReturnType<TiptapEditor["getJSON"]>) =>
      fromTiptap(doc, initialProfile, shown.current?.profile)

    const commands: Record<string, EditorCommand> = Object.assign(
      {},
      historyCommands,
      ...initialFeatures.map((feature) => feature.commands),
    )
    const sources = initialFeatures.flatMap(({ suggestion }) => suggestion?.(commands) ?? [])
    const suggestions = new SuggestionController()
    const extensions: AnyExtension[] = [
      Document,
      Paragraph,
      Text,
      HardBreak,
      UndoRedo,
      Gapcursor,
      Dropcursor,
      Placeholder.configure({ placeholder: () => latest.current.placeholder ?? "" }),
      maxLengthExtension({
        limit: () => latest.current.maxLength,
        save: (doc) => save(doc.toJSON()),
      }),
      submitExtension((editor, event) => {
        const { onSubmit, submitOnEnter } = latest.current
        const modifier = event.metaKey || event.ctrlKey
        if (!onSubmit || event.shiftKey || !(modifier || submitOnEnter)) return false
        // The image would be missing. The key is still used up, so that it adds no line.
        if (!uploading.current) onSubmit(save(editor.getJSON()))
        return true
      }),
      MentionNode,
      suggestionExtension([...mentions.map(mentionSource), ...sources], suggestions),
      ...unsupportedExtensions,
      ...initialFeatures.flatMap((feature) => feature.extensions()),
    ]
    return {
      extensions,
      suggestions,
      save,
      commands,
      sources,
      overlays: initialFeatures.flatMap(({ name, Overlay }) => (Overlay ? [<Overlay key={name} />] : [])),
    }
  })

  const editor = useEditor({
    extensions: setup.extensions,
    editable,
    autofocus: autoFocus && "end",
    // Creating it in an effect keeps the server and the first client render the same.
    immediatelyRender: false,
    // Runs again when React hides and shows the page, so it must not use the first value.
    onBeforeCreate: ({ editor }) => {
      editor.options.content = toTiptap(shown.current?.doc ?? empty, editor.schema)
    },
    onUpdate: ({ editor }) => {
      shown.current = setup.save(editor.getJSON())
      latest.current.onValueChange?.(shown.current)
    },
  })
  React.useImperativeHandle<TiptapEditor | null, TiptapEditor | null>(editorRef, () => editor, [editor])
  React.useEffect(() => {
    editor?.setEditable(editable, false)
  }, [editor, editable])

  React.useEffect(() => {
    const onUploading = (next: boolean) => {
      uploading.current = next
      latest.current.onUploadingChange?.(next)
    }
    editor?.on("uploading", onUploading)
    return () => void editor?.off("uploading", onUploading)
  }, [editor])

  // Ctrl+B and Ctrl+K are often an app's own shortcuts too. One the editor used ends here.
  React.useEffect(() => {
    if (!editor) return
    const textbox = editor.view.dom
    const contain = (event: KeyboardEvent) => {
      if (event.defaultPrevented && (event.metaKey || event.ctrlKey)) event.stopPropagation()
    }
    textbox.addEventListener("keydown", contain)
    return () => textbox.removeEventListener("keydown", contain)
  }, [editor])

  const labelId = useLabel(editor, id)
  React.useEffect(() => {
    const attributes = {
      "data-slot": "editor-textbox",
      class: cn(contentStyles, placeholderStyles),
      id,
      "aria-multiline": "true",
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy ?? (ariaLabel ? undefined : labelId),
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      "aria-required": ariaRequired,
      "aria-placeholder": placeholder,
      "aria-disabled": disabled || undefined,
      "aria-readonly": readOnly || undefined,
    }
    editor?.setOptions({
      editorProps: {
        attributes: Object.fromEntries(
          Object.entries(attributes)
            .filter(([, attribute]) => attribute !== undefined)
            .map(([key, attribute]) => [key, String(attribute)]),
        ),
      },
    })
  }, [editor, labelId, id, ariaLabel, ariaLabelledBy, ariaDescribedBy, ariaInvalid, ariaRequired, placeholder, disabled, readOnly])

  // Only a value from outside resets the document. One that came from the editor
  // and back, even as a copy, leaves it alone, so the cursor stays where it is.
  React.useEffect(() => {
    if (!editor || value === undefined || value === shown.current) return
    const previous = shown.current
    shown.current = value
    if (sameDocument(value, previous)) return
    editor
      .chain()
      .setMeta("addToHistory", false)
      .setContent(toTiptap(value?.doc ?? empty, editor.schema), { emitUpdate: false })
      .run()
  }, [editor, value])

  const sources = React.useMemo(
    () => [...mentions.map(mentionSource), ...setup.sources],
    [mentions, setup],
  )
  const context = React.useMemo<EditorContextValue>(
    () => ({
      editor,
      commands: setup.commands,
      mentions,
      fileUrl,
      uploadFile,
      getValue: () =>
        editor ? setup.save(editor.getJSON()) : (shown.current ?? createRichText(empty, initialProfile)),
      maxLength,
      size,
      editable,
    }),
    [editor, setup, mentions, fileUrl, uploadFile, initialProfile, maxLength, size, editable],
  )

  return (
    <EditorContext.Provider value={context}>
      <div
        data-slot="editor"
        data-size={size}
        data-disabled={disabled || undefined}
        data-invalid={ariaInvalid === true || ariaInvalid === "true" || undefined}
        className={cn(
          "group/editor relative flex w-full min-w-0 flex-col rounded-lg border border-input bg-transparent transition-colors has-[[data-slot=editor-textbox]:focus-visible]:border-ring has-[[data-slot=editor-textbox]:focus-visible]:ring-3 has-[[data-slot=editor-textbox]:focus-visible]:ring-ring/50 data-disabled:cursor-not-allowed data-disabled:bg-input/50 data-disabled:opacity-50 data-invalid:border-destructive data-invalid:ring-3 data-invalid:ring-destructive/20 dark:bg-input/30 dark:data-disabled:bg-input/80 dark:data-invalid:border-destructive/50 dark:data-invalid:ring-destructive/40",
          className,
        )}
        {...props}
      >
        {children}
        {setup.overlays}
        {editor && sources.length > 0 && (
          <SuggestionMenu editor={editor} controller={setup.suggestions} sources={sources} size={size} />
        )}
        {name !== undefined && <FormValue name={name} disabled={disabled} context={context} />}
      </div>
    </EditorContext.Provider>
  )
})

function sameDocument(a: RichText | null, b: RichText | null): boolean {
  const form = (value: RichText | null) => JSON.stringify(normalizeDoc(value?.doc ?? empty))
  return form(a) === form(b)
}

const FormValue = /*#__PURE__*/ withRef(function FormValue({
  name,
  disabled,
  context,
}: {
  name: string
  disabled: boolean
  context: EditorContextValue
}) {
  const json = () => {
    const value = context.getValue()
    return isEmpty(value) ? "" : JSON.stringify(value)
  }
  const current = useEditorState({ editor: context.editor, selector: json })
  return <input type="hidden" name={name} value={current ?? json()} disabled={disabled} />
})

function submitExtension(onEnter: (editor: TiptapEditor, event: KeyboardEvent) => boolean) {
  return Extension.create({
    name: "submit",
    // Before the keys that split a block or a list item, and after an open suggestion menu.
    priority: 150,
    addProseMirrorPlugins() {
      return [
        new Plugin({
          props: {
            handleKeyDown: (_, event) => event.key === "Enter" && onEnter(this.editor, event),
          },
        }),
      ]
    },
  })
}
