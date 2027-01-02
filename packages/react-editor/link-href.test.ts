import { expect, it } from "vitest"
import { toHref } from "./src/lib/link-href.js"

it.each([
  ["https://example.com/a?b=1#c", "https://example.com/a?b=1#c"],
  ["HTTP://Example.com", "http://Example.com"],
  [" example.com/path ", "https://example.com/path"],
  ["example.com:8080", "https://example.com:8080"],
  ["ada@example.com", "mailto:ada@example.com"],
  ["+1 (555) 010-0100", "tel:+15550100100"],
  ["tel:+15550100", "tel:+15550100"],
  ["https://", undefined],
  ["javascript:alert(1)", undefined],
  ["java\tscript:alert(1)", undefined],
  ["data:text/html,x", undefined],
  ["ftp://example.com", undefined],
  ["/settings", undefined],
  ["not a link", undefined],
  ["localhost", undefined],
])("%j becomes %j", (input, href) => {
  expect(toHref(input)).toBe(href)
})
