import { Children, isValidElement, type ReactElement, type ReactNode } from "react"
import { describe, expect, it } from "vitest"
import { PopoverContent } from "./src/index.js"

type Props = { children?: ReactNode; anchor?: unknown }

// The positioner sits in a portal, which server rendering leaves empty, so read
// the element tree the component returns instead.
function positioner(tree: ReactElement<Props>) {
  return Children.toArray(tree.props.children).find((child) => isValidElement<Props>(child))
}

describe("popover anchor", () => {
  // A suggestion menu opens at the text cursor, which is not an element.
  it("positions against the given anchor instead of the trigger", () => {
    const anchor = { getBoundingClientRect: () => new DOMRect(10, 20, 0, 16) }

    expect(positioner(PopoverContent({ anchor }))?.props.anchor).toBe(anchor)
  })

  it("leaves the anchor to the trigger by default", () => {
    expect(positioner(PopoverContent({}))?.props.anchor).toBeUndefined()
  })
})
