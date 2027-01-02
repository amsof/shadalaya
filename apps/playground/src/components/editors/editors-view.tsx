import { Button } from "@shadalaya/react/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@shadalaya/react/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@shadalaya/react/tabs"
import {
  CommentEditor,
  defineMention,
  Editor,
  EditorAlignSelect,
  EditorBlockquote,
  EditorBold,
  EditorBulletList,
  EditorCharacterCount,
  EditorCodeBlock,
  EditorContent,
  EditorFooter,
  EditorHeadingSelect,
  EditorHighlight,
  EditorHorizontalRule,
  EditorItalic,
  EditorLink,
  EditorOrderedList,
  EditorRedo,
  EditorTaskList,
  EditorToolbar,
  EditorToolbarGroup,
  EditorToolbarSeparator,
  EditorUndo,
  EditorViewer,
  isEmpty,
  MentionInput,
  type MentionValue,
  type RichText,
} from "@shadalaya/react-editor"
import { useState, type ReactNode } from "react"

const crew = [
  { id: "u_1", name: "Ada Lovelace", role: "Berth planner" },
  { id: "u_2", name: "Grace Hopper", role: "Customs desk" },
  { id: "u_3", name: "José Álvarez", role: "Agent" },
  { id: "u_4", name: "Katherine Johnson", role: "Scheduler" },
]

/** Stands in for a server search. */
const people = defineMention({
  kind: "user",
  trigger: "@",
  items: async ({ query, signal }) => {
    await new Promise((resolve) => setTimeout(resolve, 300))
    signal.throwIfAborted()
    return crew.filter((person) => person.name.toLowerCase().includes(query.toLowerCase()))
  },
  toMention: (person) => ({ id: person.id, label: person.name }),
  renderItem: (person) => (
    <span className="flex flex-col">
      {person.name}
      <span className="text-xs text-muted-foreground">{person.role}</span>
    </span>
  ),
})

const tags = defineMention({
  kind: "tag",
  trigger: "#",
  items: [
    { id: "t_1", label: "customs" },
    { id: "t_2", label: "delayed" },
    { id: "t_3", label: "reefer" },
  ] as MentionValue[],
  onCreate: (label) => ({ id: `t_${label}`, label }),
})

const mentions = [people, tags]

export function EditorsView() {
  return (
    <div className="grid gap-6">
      <Example title="Message" description="MentionInput. Type @ or #, and press Enter to send.">
        {(value, setValue) => (
          <MentionInput
            aria-label="Message"
            mentions={mentions}
            placeholder="Message the berth team"
            submitOnEnter
            onSubmit={() => setValue(null)}
            value={value}
            onValueChange={setValue}
          />
        )}
      </Example>

      <Example title="Comment" description="CommentEditor with a footer.">
        {(value, setValue) => (
          <CommentEditor
            aria-label="Comment"
            mentions={mentions}
            maxLength={500}
            placeholder="Write a comment"
            value={value}
            onValueChange={setValue}
          >
            <EditorFooter>
              <EditorCharacterCount />
              <Button size="sm" disabled={isEmpty(value)} onClick={() => setValue(null)}>
                Comment
              </Button>
            </EditorFooter>
          </CommentEditor>
        )}
      </Example>

      <Example title="Quiet comment" description="The same editor at touch size. Select text to see its buttons.">
        {(value, setValue) => (
          <CommentEditor
            aria-label="Quiet comment"
            toolbar="selection"
            size="touch"
            mentions={mentions}
            placeholder="Write a comment"
            value={value}
            onValueChange={setValue}
          />
        )}
      </Example>

      <Example title="Document" description="An editor composed from the parts.">
        {(value, setValue) => (
          <Editor
            aria-label="Document"
            mentions={mentions}
            placeholder="Write the handover notes"
            value={value}
            onValueChange={setValue}
          >
            <EditorToolbar>
              <EditorToolbarGroup>
                <EditorUndo />
                <EditorRedo />
              </EditorToolbarGroup>
              <EditorToolbarSeparator />
              <EditorToolbarGroup>
                <EditorHeadingSelect />
                <EditorAlignSelect />
              </EditorToolbarGroup>
              <EditorToolbarSeparator />
              <EditorToolbarGroup>
                <EditorBold />
                <EditorItalic />
                <EditorHighlight />
                <EditorLink />
              </EditorToolbarGroup>
              <EditorToolbarSeparator />
              <EditorToolbarGroup>
                <EditorBulletList />
                <EditorOrderedList />
                <EditorTaskList />
                <EditorBlockquote />
                <EditorCodeBlock />
                <EditorHorizontalRule />
              </EditorToolbarGroup>
            </EditorToolbar>
            <EditorContent />
          </Editor>
        )}
      </Example>
    </div>
  )
}

/** A field next to what it saves, as people and as machines see it. */
function Example({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: (value: RichText | null, setValue: (value: RichText | null) => void) => ReactNode
}) {
  const [value, setValue] = useState<RichText | null>(null)
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="grid items-start gap-6 lg:grid-cols-2">
        {children(value, setValue)}
        <Tabs defaultValue="viewer" className="min-w-0">
          <TabsList>
            <TabsTrigger value="viewer">Viewer</TabsTrigger>
            <TabsTrigger value="json">Saved JSON</TabsTrigger>
          </TabsList>
          <TabsContent value="viewer" className="rounded-md border p-3">
            {value && !isEmpty(value) ? (
              <EditorViewer value={value} mentions={mentions} />
            ) : (
              <p className="text-sm text-muted-foreground">Nothing written yet.</p>
            )}
          </TabsContent>
          <TabsContent value="json">
            <pre className="max-h-80 overflow-auto rounded-md border p-3 font-mono text-xs">
              {JSON.stringify(value, null, 2)}
            </pre>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
