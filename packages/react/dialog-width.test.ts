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

describe("dialog width", () => {
  // An implicit `auto` track grows to a child's min-content width, so long
  // nowrap text pushes the popup's content past its edge.
  it.each([
    ["dialog-content", DialogContent],
    ["alert-dialog-content", AlertDialogContent],
  ])("keeps the %s grid track inside the popup", (slot, Content) => {
    expect(popupClasses(Content({}), slot)).toContain("grid-cols-1")
  })

  // `w-full` left no side margin at a 320px viewport.
  it("keeps a side margin around the alert-dialog-content popup", () => {
    const classes = popupClasses(AlertDialogContent({}), "alert-dialog-content")

    expect(classes).toContain("w-[calc(100%-2rem)]")
    expect(classes).not.toContain("w-full")
  })
})
