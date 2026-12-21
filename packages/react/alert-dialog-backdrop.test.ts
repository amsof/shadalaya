import { Children, isValidElement, type ReactElement, type ReactNode } from "react"
import { describe, expect, it } from "vitest"
import { AlertDialogContent, AlertDialogOverlay } from "./src/index.js"

type Props = { children?: ReactNode; forceRender?: boolean }

// The overlay sits in a portal, which server rendering leaves empty, so read
// the element tree the component returns instead.
function overlay(tree: ReactElement<Props>) {
  return Children.toArray(tree.props.children)
    .filter((child) => isValidElement<Props>(child))
    .find((child) => child.type === AlertDialogOverlay)
}

describe("alert dialog backdrop", () => {
  // Base UI skips a dialog's backdrop when that dialog is nested inside
  // another one, such as an alert dialog opened from a Sheet, unless the
  // backdrop has `forceRender`.
  it("renders the overlay when nested in another dialog", () => {
    expect(overlay(AlertDialogContent({}))?.props.forceRender).toBe(true)
  })
})
