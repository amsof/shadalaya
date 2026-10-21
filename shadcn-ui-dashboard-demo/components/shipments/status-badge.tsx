import {
  AnchorIcon,
  CircleCheckIcon,
  ClockAlertIcon,
  NavigationIcon,
  ShieldAlertIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import type { ShipmentStatus } from "@/lib/data"

const statusMap = {
  "In transit": { variant: "secondary", icon: NavigationIcon },
  "At berth": { variant: "default", icon: AnchorIcon },
  "Customs hold": { variant: "destructive", icon: ShieldAlertIcon },
  Delivered: { variant: "outline", icon: CircleCheckIcon },
  Delayed: { variant: "destructive", icon: ClockAlertIcon },
} as const

export function StatusBadge({ status }: { status: ShipmentStatus }) {
  const { variant, icon: Icon } = statusMap[status]
  return (
    <Badge variant={variant}>
      <Icon data-icon="inline-start" />
      {status}
    </Badge>
  )
}
