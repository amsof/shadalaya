import * as React from "react"

/**
 * Makes `ref` reach a component on React 18, which strips it from the props of a
 * plain function component. React 19 passes it as a prop, so there the component
 * is returned unchanged.
 *
 * A private copy: @shadalaya/react does not export its own (D034). Applied to every
 * component by `scripts/forward-refs.mjs`.
 */
export function withRef<Component extends (props: never) => React.ReactNode>(
  component: Component,
): Component {
  if (Number.parseInt(React.version, 10) >= 19) return component

  const render = component as unknown as (props: object) => React.ReactNode
  const forwarded = React.forwardRef((props, ref) => render({ ...props, ref }))
  forwarded.displayName = component.name
  return forwarded as unknown as Component
}
