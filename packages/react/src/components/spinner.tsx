import { cn } from "../utils/cn.js"
import { Loader2Icon } from "lucide-react"
import { withRef } from "../utils/with-ref.js"


const Spinner = /*#__PURE__*/ withRef(function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <Loader2Icon
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  )
})

export { Spinner }
