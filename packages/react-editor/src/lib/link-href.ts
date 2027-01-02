import { markSpecs } from "@shadalaya/rich-text"

const safe = new RegExp(markSpecs.link.attrs.href.pattern)

/** Whether the saved format allows this address as it is. */
export function isSafeHref(href: unknown): href is string {
  return typeof href === "string" && safe.test(href)
}

/**
 * Completes an address as people write it: `example.com`, `a@example.com` or a
 * phone number. Undefined when it is not one a saved link may have.
 */
export function toHref(input: string): string | undefined {
  const text = input.trim().replace(/^[a-z]+:/i, (scheme) => scheme.toLowerCase())
  if (safe.test(text)) return text.length > text.match(/^[a-z]+:(\/\/)?/)![0].length ? text : undefined
  if (/^[^\s@/:]+@[^\s@/:]+\.[^\s@/:]+$/.test(text)) return `mailto:${text}`
  if (/^\+?[\d\s().-]{6,}$/.test(text)) return `tel:${text.replace(/[^\d+]/g, "")}`
  // A host with a dot, and maybe a port. Anything else with a colon is another scheme.
  if (/^[^\s:/?#.]+(\.[^\s:/?#.]+)+(:\d+)?([/?#]\S*)?$/.test(text)) return `https://${text}`
  return undefined
}
