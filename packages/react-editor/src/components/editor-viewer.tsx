import {
  markSpecs,
  nodeSpecs,
  type Mention,
  type RichText,
  type RichTextMark,
  type RichTextNode,
} from "@shadalaya/rich-text"
import { cn } from "@shadalaya/react/utils/cn"
import * as React from "react"
import { contentStyles } from "../lib/content-styles.js"
import { unsupportedLabel } from "../lib/unsupported-label.js"
import { renderMention, type AnyMention } from "../mention.js"
import { withRef } from "../utils/with-ref.js"

type Options = {
  /** Turns an image's saved file id into a URL. Without it, images show their description. */
  fileUrl?: (fileId: string) => string
  /** The same definitions the editor gets, for their `renderMention`. */
  mentions?: readonly AnyMention[]
}

export type EditorViewerProps = Omit<React.ComponentProps<"div">, "children"> &
  Options & {
    value: RichText | null
  }

/** Shows a saved field. Plain React without Tiptap, so it also works in a server component. */
const EditorViewer = /*#__PURE__*/ withRef(function EditorViewer({
  value,
  fileUrl,
  mentions,
  className,
  ...props
}: EditorViewerProps) {
  return (
    <div data-slot="editor-viewer" className={cn(contentStyles, className)} {...props}>
      {renderChildren(value?.doc.content, { fileUrl, mentions }, false)}
    </div>
  )
})

function renderChildren(
  content: readonly RichTextNode[] = [],
  options: Options,
  inline: boolean,
): React.ReactNode {
  return content.map((node, i) => (
    <React.Fragment key={i}>
      {(node.marks ?? []).reduceRight(renderMark, renderNode(node, options, inline))}
    </React.Fragment>
  ))
}

function renderNode(node: RichTextNode, options: Options, inline: boolean): React.ReactNode {
  const attrs = node.attrs ?? {}
  const blocks = () => renderChildren(node.content, options, false)
  // An empty line still takes up a line.
  const line = () => (node.content?.length ? renderChildren(node.content, options, true) : <br />)

  switch (node.type) {
    case "text":
      return node.text
    case "hardBreak":
      return <br />
    case "mention":
      return (
        <span data-slot="editor-mention" data-kind={String(attrs.kind)}>
          {renderMention(attrs as Mention, options.mentions ?? [])}
        </span>
      )
    case "paragraph":
      return <p style={alignment(attrs)}>{line()}</p>
    case "heading": {
      const Heading = `h${Math.min(Math.max(Number(attrs.level) || 1, 1), 6)}` as "h1"
      return <Heading style={alignment(attrs)}>{line()}</Heading>
    }
    case "bulletList":
      return <ul>{blocks()}</ul>
    case "orderedList":
      return <ol start={typeof attrs.start === "number" ? attrs.start : undefined}>{blocks()}</ol>
    case "listItem":
      return <li>{blocks()}</li>
    case "taskList":
      return <ul data-type="taskList">{blocks()}</ul>
    case "taskItem":
      return (
        <li data-checked={attrs.checked === true}>
          <input
            type="checkbox"
            checked={attrs.checked === true}
            disabled
            readOnly
            aria-label={attrs.checked === true ? "Done" : "Not done"}
          />
          <div>{blocks()}</div>
        </li>
      )
    case "blockquote":
      return <blockquote>{blocks()}</blockquote>
    case "codeBlock":
      return (
        <pre>
          <code>{line()}</code>
        </pre>
      )
    case "horizontalRule":
      return <hr />
    case "callout":
      return (
        <div role="note" data-callout={attrs.tone ?? nodeSpecs.callout.attrs.tone.default}>
          {blocks()}
        </div>
      )
    case "image":
      return renderImage(attrs, options)
    case "table":
      return (
        <div className="overflow-x-auto">
          <table>
            <tbody>{blocks()}</tbody>
          </table>
        </div>
      )
    case "tableRow":
      return <tr>{blocks()}</tr>
    case "tableHeader":
      return <th {...spans(attrs)}>{blocks()}</th>
    case "tableCell":
      return <td {...spans(attrs)}>{blocks()}</td>
    default:
      return inline ? (
        <span data-unsupported-inline="">{unsupportedLabel}</span>
      ) : (
        <div data-unsupported-block="">{unsupportedLabel}</div>
      )
  }
}

const safeHref = new RegExp(markSpecs.link.attrs.href.pattern)

function renderMark(children: React.ReactNode, { type, attrs }: RichTextMark): React.ReactNode {
  switch (type) {
    case "link": {
      const href = attrs?.href
      // The value may not have been through `parseRichText`.
      if (typeof href !== "string" || !safeHref.test(href)) return children
      return (
        <a href={href} target="_blank" rel="noopener noreferrer nofollow">
          {children}
        </a>
      )
    }
    case "bold":
      return <strong>{children}</strong>
    case "italic":
      return <em>{children}</em>
    case "underline":
      return <u>{children}</u>
    case "strike":
      return <s>{children}</s>
    case "code":
      return <code>{children}</code>
    case "highlight":
      return <mark data-color={String(attrs?.color)}>{children}</mark>
    default:
      return children
  }
}

function renderImage(attrs: Record<string, unknown>, { fileUrl }: Options): React.ReactNode {
  const alt = typeof attrs.alt === "string" ? attrs.alt : ""
  if (!fileUrl) return <div data-unsupported-block="">{alt || "Image"}</div>
  return (
    <img
      src={fileUrl(String(attrs.fileId))}
      alt={alt}
      width={Number(attrs.width) || undefined}
      height={Number(attrs.height) || undefined}
      loading="lazy"
    />
  )
}

function alignment({ textAlign }: Record<string, unknown>): React.CSSProperties | undefined {
  const known = nodeSpecs.paragraph.attrs.textAlign.values?.includes(String(textAlign))
  return known ? { textAlign: textAlign as React.CSSProperties["textAlign"] } : undefined
}

function spans({ colspan, rowspan }: Record<string, unknown>) {
  return { colSpan: Number(colspan) || undefined, rowSpan: Number(rowspan) || undefined }
}

export { EditorViewer }
