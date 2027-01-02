# @shadalaya/rich-text

The format every Shadalaya rich text field is saved in. Web, iOS, Android and Flutter read and write the same JSON, and servers validate it with this package or with the JSON Schema.

No dependencies, no React and no editor. ESM only.

## On the server

```ts
import { getMentions, parseRichText } from "@shadalaya/rich-text"

const result = parseRichText(await request.json(), { profile: "comment" })
if (!result.ok) return badRequest(result.issues) // [{ path: "doc.content[2]", message: "…" }]

await db.comments.insert(result.value)
notify(getMentions(result.value, "user")) // [{ kind: "user", id: "u_42", label: "Grace Hopper" }]
```

`result.value` is in normal form and its `text` is regenerated, so never trust or store the input itself. Always pass `profile`: without it, the sender chooses what is allowed.

Servers in other languages validate against `@shadalaya/rich-text/schema/v1.json` (JSON Schema 2020-12), and also limit nesting to 64 levels and regenerate `text`, which a schema cannot do.

## What is saved

```json
{
  "v": 1,
  "profile": "comment",
  "text": "@Grace Hopper please check",
  "doc": {
    "type": "doc",
    "content": [
      {
        "type": "paragraph",
        "content": [
          { "type": "mention", "attrs": { "kind": "user", "id": "u_42", "label": "Grace Hopper" } },
          { "type": "text", "text": " please " },
          { "type": "text", "text": "check", "marks": [{ "type": "bold" }] }
        ]
      }
    ]
  }
}
```

- `doc` is the content. It is a tree of nodes, and `marks` are the styles on a piece of text.
- `text` is a plain copy for search, previews and notifications.
- `profile` limits the nodes and marks. Each one includes those before it:

| Profile | Nodes | Marks |
| --- | --- | --- |
| `plain` | `paragraph`, `hardBreak`, `mention` | |
| `comment` | `bulletList`, `orderedList`, `taskList` | `link`, `bold`, `italic`, `underline`, `strike`, `code` |
| `document` | `heading`, `blockquote`, `codeBlock`, `horizontalRule`, `callout`, `image`, `table` | `highlight` |

`src/spec.ts` lists every node with its attributes. People, tags and anything else an app refers to are one `mention` node with a `kind`.

## Rules for every client

An app that reads or writes this format itself, such as a native mobile app, follows these. The files in `fixtures/v1` are for its tests: each must load and save with no change, and its `text` is the expected plain text.

1. **Keep what you do not know.** A newer client may have saved a node, mark, attribute or attribute value this one has never heard of. Show a placeholder for an unknown node, and write all of it back unchanged.
2. **Write only what differs from the default.** Leave out null attributes, attributes at their default, and empty `attrs`, `marks` and `content`.
3. **Names, not values.** A highlight is `yellow`, not a hex code, so each platform picks its own light and dark shade.
4. **File ids, not URLs.** An image has a `fileId`. The client turns it into a URL when it draws the image.
5. **Links are `https`, `http`, `mailto` or `tel`.** Check again before opening one.

A mention's `label` is its name at the time of writing. An app can look up the current one by `id`.

## Exports

| Export | What it does |
| --- | --- |
| `parseRichText(input, { profile, strict })` | Validates untrusted input. Unknown content is listed in `result.unknown`; `strict` rejects it |
| `createRichText(doc, profile)` | Wraps a document you built yourself |
| `toPlainText(value)`, `getMentions(value, kind?)`, `isEmpty(value)` | Read a saved field. `isEmpty(null)` is true |
| `normalizeDoc(doc)` | Normal form of a document, to compare two |
| `upgradeRichText(saved)` | Brings an older version up to date. `parseRichText` does this already |
| `nodeSpecs`, `markSpecs`, `profiles` | The spec itself |

## Changing the format

Add to `src/spec.ts`, add it to a file in `fixtures/v1`, and run `npx vitest run json-schema -u` to rewrite the schema. Ship it in the mobile viewers before an editor can save it.

Adding a node, mark or attribute is not a new version, because rule 1 protects it. A change that older clients would misread is: raise `v` and add a step to `src/upgrade.ts`.
