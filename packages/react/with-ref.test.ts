import { afterEach, describe, expect, it, vi } from "vitest"
import * as React from "react"
import { withRef } from "./src/utils/with-ref.js"

const version = vi.hoisted(() => ({ current: "19.0.0" }))
vi.mock("react", async (original) => ({
  ...(await original<typeof import("react")>()),
  get version() {
    return version.current
  },
}))

const Component = (props: { ref?: React.Ref<HTMLDivElement> }) => React.createElement("div", props)

describe("withRef", () => {
  afterEach(() => {
    version.current = "19.0.0"
  })

  it("returns the component unchanged on React 19", () => {
    expect(withRef(Component)).toBe(Component)
  })

  it("hands the ref to the component on React 18", () => {
    version.current = "18.3.1"
    const wrapped = withRef(Component) as unknown as {
      render: (props: object, ref: unknown) => React.ReactElement<{ ref: unknown }>
    }
    const ref = { current: null }

    expect(wrapped.render({}, ref).props.ref).toBe(ref)
  })
})
