// Wraps every component in packages/react and packages/react-editor in `withRef`, so refs work on React 18.
// Run it again after regenerating shadcn source. `--check` only reports.
import { readFileSync, readdirSync, writeFileSync } from "node:fs"
import ts from "typescript"

const dirs = ["react/src/components/", "react-editor/src/components/", "react-editor/src/lib/"].map(
  (path) => new URL(`../packages/${path}`, import.meta.url),
)
const files = dirs.flatMap((dir) =>
  readdirSync(dir)
    .filter((name) => name.endsWith(".tsx"))
    .map((name) => new URL(name, dir)),
)
const check = process.argv.includes("--check")
const isComponentName = (name) => /^[A-Z][a-z]/.test(name)
const unwrapped = []

for (const url of files) {
  const file = url.pathname.split("/packages/")[1]
  let source = readFileSync(url, "utf8")
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const edits = []

  for (const node of tree.statements) {
    if (ts.isFunctionDeclaration(node) && node.name && isComponentName(node.name.text)) {
      const name = node.name.text
      edits.push([node.getStart(), `const ${name} = /*#__PURE__*/ withRef(`], [node.end, ")"])
      unwrapped.push(`${file}: ${name}`)
    } else if (ts.isVariableStatement(node)) {
      const [{ name, initializer }] = node.declarationList.declarations
      if (isComponentName(name.getText()) && initializer && ts.isArrowFunction(initializer)) {
        edits.push([initializer.getStart(), "/*#__PURE__*/ withRef("], [initializer.end, ")"])
        unwrapped.push(`${file}: ${name.getText()}`)
      }
    }
  }
  if (check || !edits.length) continue

  for (const [position, text] of edits.sort((a, b) => b[0] - a[0])) {
    source = source.slice(0, position) + text + source.slice(position)
  }
  if (!source.includes("utils/with-ref.js")) {
    const lastImport = tree.statements.filter(ts.isImportDeclaration).at(-1)
    const line = `import { withRef } from "../utils/with-ref.js"`
    // Imports all sit above the edits, so their positions still hold.
    source = lastImport
      ? `${source.slice(0, lastImport.end)}\n${line}${source.slice(lastImport.end)}`
      : `${line}\n${source}`
  }
  writeFileSync(url, source)
}

if (check && unwrapped.length) {
  console.error(`Not wrapped in withRef. Run node scripts/forward-refs.mjs:\n${unwrapped.join("\n")}`)
  process.exit(1)
}
console.log(check ? "Every component is wrapped." : `Wrapped ${unwrapped.length} components.`)
