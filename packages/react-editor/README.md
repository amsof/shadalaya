# @shadalaya/react-editor

Rich text editors and a read-only viewer for React, built on [Tiptap](https://tiptap.dev). Every field saves [`@shadalaya/rich-text`](../rich-text/README.md), the same JSON that mobile apps and servers read and write.

## Install

```sh
npm install @shadalaya/react-editor @shadalaya/react @shadalaya/theme tailwindcss
```

Set up the theme as in the [`@shadalaya/react` README](../react/README.md), and point Tailwind at this package too:

```css
@source "../node_modules/@shadalaya/react/dist";
@source "../node_modules/@shadalaya/react-editor/dist";
```

React 18 and 19. ESM only.

## Mentions and tags

`MentionInput` is a text box for short messages. Each thing people can mention is defined once:

```tsx
import { defineMention, EditorViewer, MentionInput } from "@shadalaya/react-editor"

const people = defineMention({
  kind: "user",
  trigger: "@",
  items: ({ query, signal }) => api.searchUsers(query, { signal }),
  toMention: (user) => ({ id: user.id, label: user.name }),
  renderItem: (user) => <UserRow user={user} />,
  renderMention: (mention) => <UserChip id={mention.id}>{mention.label}</UserChip>,
})

const tags = defineMention({
  kind: "tag",
  trigger: "#",
  items: [{ id: "t_7", label: "safety" }],
  onCreate: (label) => api.createTag(label), // optional: offers "Create #label"
})

<MentionInput mentions={[people, tags]} value={value} onValueChange={setValue} onSubmit={send} submitOnEnter />
<EditorViewer mentions={[people, tags]} value={message.body} />
```

- `items` is a list, filtered by label without regard to case or accents, or a search. A search waits `debounce` (150 ms) for more typing, and `signal` is aborted when its answer is no longer needed.
- Everything but `kind` and `trigger` is optional when items have an `id` and a `label`.
- A mention is saved as its `kind`, `id` and `label`. Read them on the server with `getMentions`. `renderMention` can look up a current name by `id`.
- The other editors take `mentions` too. To use definitions in a server component, put them in a file without `"use client"` and import `defineMention` from `@shadalaya/react-editor/mention`.

## Compose an editor

```tsx
import { Editor, EditorCharacterCount, EditorContent, EditorFooter } from "@shadalaya/react-editor"

const [value, setValue] = useState<RichText | null>(null)

<Editor profile="comment" value={value} onValueChange={setValue} maxLength={500} placeholder="Write a comment">
  <EditorContent />
  <EditorFooter>
    <EditorCharacterCount />
  </EditorFooter>
</Editor>
```

| Prop | Purpose |
| --- | --- |
| `value`, `defaultValue`, `onValueChange` | Controlled or not, always the saved format. `null` is an empty field. The document resets only when `value` changes from outside, so the cursor stays put while typing |
| `profile` | `plain`, `comment` or `document` (default): what the field may hold. Validate it with the same profile on the server |
| `features` | A list replaces the profile's features. A function adds to them: `(defaults) => [...defaults, mine]` |
| `mentions` | Results of `defineMention` |
| `placeholder`, `disabled`, `readOnly`, `autoFocus` | As on a text field |
| `maxLength` | Counts `value.text`. A saved text that is already longer is kept |
| `id`, `aria-label`, `aria-invalid`, … | Go to the text area. `<FieldLabel htmlFor>` works |
| `name` | Submits the value as JSON in a form, or `""` when it is empty |
| `onSubmit`, `submitOnEnter` | Called on Cmd/Ctrl+Enter, or on Enter for a chat box |
| `size="touch"` | 44px targets |
| `editorRef` | The Tiptap editor, for example `editorRef.current?.commands.focus()` |

`profile`, `features`, and the kinds and triggers of `mentions` are read when the editor mounts. Give the editor a new `key` to change them.

`MentionInput` takes the same props except `profile` and `features`. Inside any editor, `useEditorContext()` gives the Tiptap `editor`, the `commands` of its features, and `getValue()`.

## Show a saved field

```tsx
import { EditorViewer } from "@shadalaya/react-editor/editor-viewer"

<EditorViewer value={comment.body} fileUrl={(fileId) => `/files/${fileId}`} />
```

It is plain React without Tiptap, works in a server component, and shows every block of the format. Import it from its own path so that a page that only displays comments does not load the editor.

## Content an editor cannot show

A newer app may have saved a block this version has never heard of, and a comment editor may be handed a document with a table. Both are shown as "Unsupported content" and saved back unchanged. If that content needs a larger `profile` than the editor's, the saved value keeps the larger one.

## Adding a feature

One file describes a feature. `saves` may only name what `@shadalaya/rich-text` defines, so the web cannot save a block that mobile has never seen: add it there first.

```tsx
export const bold = defineEditorFeature({
  name: "bold",
  saves: { marks: ["bold"] },
  extensions: () => [Bold],
  commands: {
    toggleBold: {
      label: "Bold",
      icon: BoldIcon,
      shortcut: "Mod-B",
      run: (editor) => editor.chain().focus().toggleBold().run(),
      isActive: (editor) => editor.isActive("bold"),
    },
  },
})
```

The Tiptap node or mark must have the same name as in the format. All `@tiptap/*` packages are pinned to one exact version, because they only work together at the same version. Upgrade them in one step.
