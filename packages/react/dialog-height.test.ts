import { Children, isValidElement, type ReactElement, type ReactNode } from "react"
import { describe, expect, it } from "vitest"
import { AlertDialogContent, DialogContent } from "./src/index.js"

type Props = { className?: string; children?: ReactNode; "data-slot"?: string }

// The popups sit in a portal, which server rendering leaves empty, so read the
// element tree the component returns instead.
function popupClasses(tree: ReactElement<Props>, slot: string) {
  const popup = Children.toArray(tree.props.children)
    .filter((child) => isValidElement<Props>(child))
    .find((child) => child.props["data-slot"] === slot)

  return popup?.props.className?.split(" ")
}

describe.each([
  ["dialog-content", DialogContent],
  ["alert-dialog-content", AlertDialogContent],
])("%s height", (slot, Content) => {
  // The popup is centered, so without a limit tall content runs off both the
  // top and the bottom of the screen, where it cannot be scrolled to.
  it("stays on the screen and scrolls", () => {
    expect(popupClasses(Content({}), slot)).toEqual(
      expect.arrayContaining(["max-h-[calc(100dvh-2rem)]", "overflow-y-auto"]),
    )
  })

  it("lets className replace the limit and the scrolling", () => {
    const classes = popupClasses(Content({ className: "max-h-96 overflow-hidden" }), slot)

    expect(classes).toEqual(expect.arrayContaining(["max-h-96", "overflow-hidden"]))
    expect(classes).not.toContain("max-h-[calc(100dvh-2rem)]")
    expect(classes).not.toContain("overflow-y-auto")
  })
})
