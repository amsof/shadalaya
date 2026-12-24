import { cn } from "../utils/cn.js"
import { withRef } from "../utils/with-ref.js"

const AspectRatio = /*#__PURE__*/ withRef(function AspectRatio({
  ratio,
  className,
  ...props
}: React.ComponentProps<"div"> & { ratio: number }) {
  return (
    <div
      data-slot="aspect-ratio"
      style={
        {
          "--ratio": ratio,
        } as React.CSSProperties
      }
      className={cn("relative aspect-(--ratio)", className)}
      {...props}
    />
  )
})

export { AspectRatio }
