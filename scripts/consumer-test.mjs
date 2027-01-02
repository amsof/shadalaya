// Installs the packed packages into fresh apps outside this workspace and builds
// them, the way a downstream app gets them. Run `npm run build` first.
import { execFileSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"

const root = new URL("..", import.meta.url).pathname
const work = mkdtempSync(join(tmpdir(), "shadalaya-consumer-"))

const run = (cwd, command, args) => execFileSync(command, args, { cwd, stdio: "inherit" })

function write(app, files) {
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(app, path)), { recursive: true })
    writeFileSync(join(app, path), content)
  }
}

run(root, "node", ["scripts/forward-refs.mjs", "--check"])
run(root, "npm", [
  "pack",
  "-w", "@shadalaya/core",
  "-w", "@shadalaya/theme",
  "-w", "@shadalaya/rich-text",
  "-w", "@shadalaya/react",
  "-w", "@shadalaya/react-editor",
  "--pack-destination", work,
])
const tarballs = readdirSync(work).map((file) => join(work, file))

// The same setup the READMEs give.
const css = `@import "tailwindcss";
@import "@shadalaya/theme/tailwind.css";
@import "@shadalaya/theme/tokens.css";
@source "../node_modules/@shadalaya/react/dist";
@source "../node_modules/@shadalaya/react-editor/dist";
`

const common = ["tailwindcss@4", "typescript@5"]
const react = (major) => [
  `react@${major}`, `react-dom@${major}`, `@types/react@${major}`, `@types/react-dom@${major}`,
]

/** Every public component module, so a new one is covered without editing this. */
const modulesOf = (name) =>
  Object.keys(JSON.parse(readFileSync(join(root, `packages/${name}/package.json`), "utf8")).exports)
    .filter((key) => key !== "." && !/^\.\/(hooks\/|utils\/|features$|mention$)/.test(key))
    .map((key) => `@shadalaya/${name}/${key.slice(2)}`)
const modules = [...modulesOf("react"), ...modulesOf("react-editor")]

// A Server Component that renders something from every module. Rendering, not only
// importing, is what finds a missing "use client".
const elements = `      <Sidebar />
      <SidebarTrigger />
      <Accordion><AccordionItem value="a"><AccordionTrigger>A</AccordionTrigger><AccordionContent>B</AccordionContent></AccordionItem></Accordion>
      <Alert><AlertTitle>A</AlertTitle></Alert>
      <AlertDialog><AlertDialogTrigger>Open</AlertDialogTrigger><AlertDialogContent><AlertDialogTitle>A</AlertDialogTitle><AlertDialogBody>B</AlertDialogBody><AlertDialogCancel>No</AlertDialogCancel></AlertDialogContent></AlertDialog>
      <AspectRatio ratio={1} />
      <Attachment><AttachmentMedia /><AttachmentContent><AttachmentTitle>A</AttachmentTitle></AttachmentContent></Attachment>
      <Avatar><AvatarImage src="a.png" /><AvatarFallback>A</AvatarFallback></Avatar>
      <Badge>A</Badge>
      <Breadcrumb><BreadcrumbList><BreadcrumbItem><BreadcrumbLink href="/">A</BreadcrumbLink></BreadcrumbItem></BreadcrumbList></Breadcrumb>
      <Bubble><BubbleContent>A</BubbleContent></Bubble>
      <Button>A</Button>
      <ButtonGroup><ButtonGroupText>A</ButtonGroupText></ButtonGroup>
      <Calendar />
      <Card><CardHeader><CardTitle>A</CardTitle></CardHeader></Card>
      <Carousel><CarouselContent><CarouselItem>A</CarouselItem></CarouselContent><CarouselNext /></Carousel>
      <ChartContainer config={{}}><div /></ChartContainer>
      <Checkbox />
      <CodeBlock><CodeBlockCopyButton value="x" /></CodeBlock>
      <Collapsible><CollapsibleTrigger>A</CollapsibleTrigger><CollapsibleContent>B</CollapsibleContent></Collapsible>
      <Combobox><ComboboxInput /></Combobox>
      <Combobox multiple><ComboboxChips><ComboboxChipsInput /></ComboboxChips></Combobox>
      <Command><CommandInput /><CommandList><CommandEmpty>A</CommandEmpty><CommandGroup><CommandItem>A</CommandItem></CommandGroup></CommandList></Command>
      <CommandDialog><Command /></CommandDialog>
      <ContextMenu><ContextMenuTrigger>A</ContextMenuTrigger></ContextMenu>
      <Dialog><DialogTrigger>Open</DialogTrigger><DialogContent><DialogTitle>A</DialogTitle><DialogBody>B</DialogBody></DialogContent></Dialog>
      <DirectionProvider direction="ltr"><span /></DirectionProvider>
      <Drawer><DrawerTrigger>Open</DrawerTrigger></Drawer>
      <DropdownMenu><DropdownMenuTrigger>A</DropdownMenuTrigger></DropdownMenu>
      <Empty><EmptyHeader><EmptyTitle>A</EmptyTitle></EmptyHeader></Empty>
      <Field><FieldLabel>A</FieldLabel><FieldError>B</FieldError></Field>
      <HoverCard><HoverCardTrigger>A</HoverCardTrigger></HoverCard>
      <Input />
      <InputGroup><InputGroupAddon>@</InputGroupAddon><InputGroupInput /></InputGroup>
      <InputOTP maxLength={1}><InputOTPGroup><InputOTPSlot index={0} /></InputOTPGroup></InputOTP>
      <Item><ItemContent><ItemTitle>A</ItemTitle></ItemContent></Item>
      <Kbd>K</Kbd>
      <Label>A</Label>
      <Marker><MarkerContent>A</MarkerContent></Marker>
      <Menubar><MenubarMenu><MenubarTrigger>A</MenubarTrigger></MenubarMenu></Menubar>
      <Message><MessageContent>A</MessageContent></Message>
      <MessageScrollerProvider><MessageScroller><MessageScrollerViewport><MessageScrollerContent><MessageScrollerItem>A</MessageScrollerItem></MessageScrollerContent></MessageScrollerViewport><MessageScrollerButton /></MessageScroller></MessageScrollerProvider>
      <NativeSelect><NativeSelectOption>A</NativeSelectOption></NativeSelect>
      <NavigationMenu><NavigationMenuList><NavigationMenuItem><NavigationMenuLink href="/">A</NavigationMenuLink></NavigationMenuItem></NavigationMenuList></NavigationMenu>
      <Pagination><PaginationContent><PaginationItem><PaginationLink href="/">1</PaginationLink></PaginationItem></PaginationContent></Pagination>
      <Popover><PopoverTrigger>A</PopoverTrigger></Popover>
      <Progress value={1} />
      <Questionnaire><QuestionnaireItem name="a"><QuestionnaireTitle>A</QuestionnaireTitle><QuestionnaireInput /></QuestionnaireItem><QuestionnaireActions><QuestionnaireNext /></QuestionnaireActions></Questionnaire>
      <RadioGroup><RadioGroupItem value="a" /></RadioGroup>
      <ResizablePanelGroup><ResizablePanel>A</ResizablePanel><ResizableHandle /><ResizablePanel>B</ResizablePanel></ResizablePanelGroup>
      <ScrollArea>A</ScrollArea>
      <Select><SelectTrigger><SelectValue /></SelectTrigger></Select>
      <Separator />
      <Sheet><SheetTrigger>A</SheetTrigger></Sheet>
      <Skeleton />
      <Slider />
      <Sonner />
      <Spinner />
      <Switch />
      <Table><TableBody><TableRow><TableCell>A</TableCell></TableRow></TableBody></Table>
      <Tabs><TabsList><TabsTrigger value="a">A</TabsTrigger></TabsList></Tabs>
      <Textarea />
      <Toaster />
      <Toggle>A</Toggle>
      <ToggleGroup><ToggleGroupItem value="a">A</ToggleGroupItem></ToggleGroup>
      <TooltipProvider><Tooltip><TooltipTrigger>A</TooltipTrigger></Tooltip></TooltipProvider>
      <Trace><TraceLine><TraceTitle>A</TraceTitle></TraceLine><TraceCollapsible><TraceCollapsibleTrigger>A</TraceCollapsibleTrigger><TraceCollapsibleContent>B</TraceCollapsibleContent></TraceCollapsible></Trace>`

const componentsIn = (jsx) => [...new Set([...jsx.matchAll(/<([A-Z]\w*)/g)].map((m) => m[1]))]
const names = [...new Set(["SidebarProvider", ...componentsIn(elements)])]

const editorElements = `      <CommentEditor aria-label="Comment" />
      <DocumentEditor aria-label="Page" />
      <MentionInput aria-label="Message" />
      <Editor aria-label="Document"><EditorToolbar><EditorBold /><EditorHeadingSelect /></EditorToolbar><EditorContent /><EditorBubbleMenu><EditorLink /></EditorBubbleMenu></Editor>
      <EditorViewer value={saved} mentions={[people]} />`
const editorNames = componentsIn(editorElements)

// What a server would hand to both: the format package and the mention entry have to work there.
const editorSetup = `const people = defineMention({
  kind: "user",
  trigger: "@",
  items: [{ id: "u_1", label: "Ada" }],
  renderMention: (mention) => <b>{"Dr. " + mention.label}</b>,
})
const saved = createRichText({
  type: "doc",
  content: [{ type: "paragraph", content: [{ type: "mention", attrs: { kind: "user", id: "u_1", label: "Ada" } }] }],
}, "comment")
`

const nextPage = `${modules.map((path, i) => `import * as m${i} from "${path}"`).join("\n")}
import { ${names.join(", ")} } from "@shadalaya/react"
import { ${editorNames.join(", ")} } from "@shadalaya/react-editor"
import { defineMention } from "@shadalaya/react-editor/mention"
import { createRichText } from "@shadalaya/rich-text"

${editorSetup}
const modules: Record<string, unknown>[] = [${modules.map((_, i) => `m${i}`).join(", ")}]
const rendered: unknown[] = [${[...names, ...editorNames].join(", ")}]

// A module added to the package must be rendered below too.
const missed = modules.filter((module) => !Object.values(module).some((value) => rendered.includes(value)))

export default function Page() {
  if (missed.length) throw new Error("Not rendered: " + missed.map((m) => Object.keys(m).join()).join("; "))
  return (
    <SidebarProvider>
${elements}
${editorElements}
    </SidebarProvider>
  )
}
`

// Imported before the library: Base UI checks for a document when it loads, and
// without one its popups never mount.
const react18Dom = `import { JSDOM } from "jsdom"

const { window } = new JSDOM("", { pretendToBeVisual: true, url: "http://localhost/" })
const observer = class { observe() {} unobserve() {} disconnect() {} takeRecords() { return [] } }
const media = () => ({ matches: false, addEventListener() {}, removeEventListener() {} })
for (const key of Object.getOwnPropertyNames(window)) {
  if (!(key in globalThis)) (globalThis as any)[key] = (window as any)[key]
}
for (const [key, value] of Object.entries({
  window, document: window.document, navigator: window.navigator, Event: window.Event,
  CustomEvent: window.CustomEvent, getComputedStyle: window.getComputedStyle.bind(window),
  matchMedia: media, ResizeObserver: observer, IntersectionObserver: observer,
  IS_REACT_ACT_ENVIRONMENT: true,
})) {
  Object.defineProperty(globalThis, key, { value, configurable: true, writable: true })
}
Object.assign(window, { matchMedia: media, ResizeObserver: observer, IntersectionObserver: observer })
window.Element.prototype.scrollIntoView = () => {}
window.Element.prototype.scrollTo = () => {}
// jsdom has no layout, and ProseMirror measures the cursor.
window.Range.prototype.getClientRects = () => [] as any
window.Range.prototype.getBoundingClientRect = () => new window.DOMRect()
`

// React 18 strips `ref` from plain function components. This renders everything
// in a DOM, with the popups that take refs open, and reads the refs back.
const popups = [
  "DialogClose", "DropdownMenuContent", "DropdownMenuItem", "PopoverContent", "PopoverTrigger",
  "SelectContent", "SelectItem", "SelectTrigger", "SelectValue", "TooltipContent",
  "ComboboxContent", "ComboboxItem", "ComboboxList",
]
const react18App = `import "./dom.js"
import * as React from "react"
import { createRoot } from "react-dom/client"
import { act } from "react-dom/test-utils"
import * as lib from "@shadalaya/react"
import { ${[...new Set([...names, ...popups])].join(", ")} } from "@shadalaya/react"
import * as editorLib from "@shadalaya/react-editor"
import { ${editorNames.join(", ")}, defineMention, type RichText } from "@shadalaya/react-editor"
import { createRichText } from "@shadalaya/rich-text"

${editorSetup}
const failures: string[] = []
console.error = console.warn = (...args: unknown[]) => {
  const text = args.map(String).join(" ")
  if (text.includes("cannot be given refs")) failures.push(text.slice(0, 400))
}

async function render(element: React.ReactElement, check?: () => void | Promise<void>) {
  const root = createRoot(window.document.body.appendChild(window.document.createElement("div")))
  await act(async () => root.render(<SidebarProvider>{element}</SidebarProvider>))
  await check?.()
  await act(async () => root.unmount())
}

async function main() {
  assert(React.version.startsWith("18."), "expected React 18, got " + React.version)

  // Every component this package defines must forward refs, not only the ones below.
  const thirdParty = new Set(["Combobox", "Select", "ChartTooltip", "ChartLegend", "DirectionProvider"])
  for (const [name, value] of Object.entries({ ...lib, ...editorLib })) {
    if (/^[A-Z][a-z]/.test(name) && typeof value === "function" && !thirdParty.has(name)) {
      failures.push(name + " does not forward refs")
    }
  }

  for (const element of [
${[elements, editorElements].join("\n").split("\n").map((line) => "    " + line.trim()).join(",\n")},
    <Dialog defaultOpen><DialogContent><DialogTitle>A</DialogTitle><DialogClose render={<Button />}>x</DialogClose></DialogContent></Dialog>,
    <DropdownMenu defaultOpen><DropdownMenuTrigger render={<Button />}>A</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem>B</DropdownMenuItem></DropdownMenuContent></DropdownMenu>,
    <Popover defaultOpen><PopoverTrigger render={<Button />}>A</PopoverTrigger><PopoverContent>B</PopoverContent></Popover>,
    <Select defaultOpen><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="a">A</SelectItem></SelectContent></Select>,
    <TooltipProvider><Tooltip defaultOpen><TooltipTrigger render={<Button />}>A</TooltipTrigger><TooltipContent>B</TooltipContent></Tooltip></TooltipProvider>,
    <Combobox items={["a"]} defaultOpen><ComboboxInput /><ComboboxContent><ComboboxList>{(item: string) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}</ComboboxList></ComboboxContent></Combobox>,
  ]) {
    await render(element, () => {
      // An element that starts open must really have mounted its popup.
      if (element.props.defaultOpen || element.props.children?.props?.defaultOpen) {
        assert(window.document.querySelector("[data-base-ui-portal]"), "a popup did not open")
      }
    })
  }

  const refs = {
    button: React.createRef<HTMLButtonElement>(),
    input: React.createRef<HTMLInputElement>(),
    textarea: React.createRef<HTMLTextAreaElement>(),
    card: React.createRef<HTMLDivElement>(),
  }
  await render(
    <>
      <Button ref={refs.button}>A</Button>
      <Input ref={refs.input} />
      <Textarea ref={refs.textarea} />
      <Card ref={refs.card} />
    </>,
    () => {
      for (const [name, ref] of Object.entries(refs)) assert(ref.current, name + " ref is null")
    },
  )

  // Typing a trigger, choosing from the menu, and saving.
  const field = React.createRef<HTMLDivElement>()
  const editor = { current: null as any }
  let value: RichText | null = null
  await render(
    <MentionInput ref={field} editorRef={editor} aria-label="Message" mentions={[people]} onValueChange={(next) => { value = next }} />,
    async () => {
      assert(field.current, "MentionInput ref is null")
      assert(editor.current, "editorRef is null")
      await act(async () => editor.current.chain().focus().insertContent("Hi @ad").run())
      await act(async () => new Promise((resolve) => setTimeout(resolve, 50)))
      const option = window.document.querySelector<HTMLElement>("[role=option]")
      assert(option, "typing @ opened no menu")
      await act(async () => option.click())
      const text = (value as RichText | null)?.text
      assert(text?.trim() === "Hi @Ada", "the mention was not saved: " + JSON.stringify(text))
    },
  )

  assert(!failures.length, failures.join("\\n"))
  process.exit(0)
}

function assert(condition: unknown, message: string): asserts condition {
  if (condition) return
  process.stderr.write(message + "\\n")
  process.exit(1)
}

main().catch((error) => assert(false, String(error?.stack ?? error)))
`

const apps = {
  next: {
    dependencies: [...react(19), "next@16", "@tailwindcss/postcss@4", "@types/node@22"],
    files: {
      "package.json": `{ "name": "next-consumer", "private": true, "type": "module" }`,
      "postcss.config.mjs": `export default { plugins: { "@tailwindcss/postcss": {} } }\n`,
      "app/globals.css": css,
      "app/layout.tsx": `import "./globals.css"
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>
}
`,
      "app/page.tsx": nextPage,
    },
    build: [["npx", ["next", "build"]]],
    output: ".next/static",
  },
  vite: {
    dependencies: [...react(19), "vite@8", "@tailwindcss/vite@4"],
    files: {
      "package.json": `{ "name": "vite-consumer", "private": true, "type": "module" }`,
      "vite.config.js": `import tailwindcss from "@tailwindcss/vite"
export default { plugins: [tailwindcss()] }
`,
      "tsconfig.json": JSON.stringify({
        compilerOptions: {
          target: "ES2022", module: "ESNext", moduleResolution: "bundler",
          jsx: "react-jsx", strict: true, noEmit: true, skipLibCheck: false,
          types: [],
        },
        include: ["src/main.tsx"],
      }),
      "index.html": `<div id="root"></div><script type="module" src="/src/main.tsx"></script>\n`,
      "src/css.d.ts": "",
      "src/index.css": css,
      "src/main.tsx": `/// <reference types="vite/client" />
import { createRoot } from "react-dom/client"
import { Button, Input, Switch } from "@shadalaya/react"
import { CommentEditor } from "@shadalaya/react-editor"
import "./index.css"

createRoot(document.getElementById("root")!).render(
  <>
    <Input size="touch" />
    <Switch />
    <Button>Save</Button>
    <CommentEditor aria-label="Comment" />
  </>,
)
`,
    },
    // skipLibCheck is left on for the check itself: third-party types are not ours.
    build: [["npx", ["tsc", "-p", "tsconfig.json", "--skipLibCheck"]], ["npx", ["vite", "build"]]],
    output: "dist",
  },
  react18: {
    dependencies: [...react(18), "jsdom@26", "@types/jsdom@21", "@types/node@22"],
    files: {
      "package.json": `{ "name": "react18-consumer", "private": true, "type": "module" }`,
      "tsconfig.json": JSON.stringify({
        compilerOptions: {
          target: "ES2022", module: "NodeNext", jsx: "react-jsx", strict: true,
          skipLibCheck: true, rootDir: "src", outDir: "out",
        },
        include: ["src"],
      }),
      "src/dom.ts": react18Dom,
      "src/main.tsx": react18App,
    },
    build: [["npx", ["tsc", "-p", "tsconfig.json"]], ["node", ["out/main.js"]]],
  },
}

function builtCss(dir) {
  return readdirSync(dir, { recursive: true })
    .filter((file) => file.endsWith(".css"))
    .map((file) => readFileSync(join(dir, file), "utf8"))
    .join("\n")
}

for (const [name, { dependencies, files, build, output }] of Object.entries(apps)) {
  console.log(`\n=== ${name} consumer ===`)
  const app = join(work, name)
  write(app, files)
  run(app, "npm", ["install", "--no-audit", "--no-fund", ...tarballs, ...common, ...dependencies])
  for (const [command, args] of build) run(app, command, args)

  if (!output) continue
  const styles = builtCss(join(app, output))
  // Only the package's Switch uses this height, so it proves @source worked.
  if (!styles.includes("18.4px")) throw new Error(`${name}: component classes are missing from the CSS`)
  // Only the editor's task list uses this selector.
  if (!styles.includes("taskList")) throw new Error(`${name}: editor classes are missing from the CSS`)
  if (!/\[data-theme=("?)dark\1\] \*/.test(styles)) {
    throw new Error(`${name}: dark: utilities do not match data-theme="dark"`)
  }
}

rmSync(work, { recursive: true, force: true })
console.log("\nConsumer test passed.")
