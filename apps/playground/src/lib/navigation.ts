import {
  CalendarDaysIcon,
  LayoutGridIcon,
  MessagesSquareIcon,
  PackageIcon,
  PenLineIcon,
  Settings2Icon,
  ShapesIcon,
  type LucideIcon,
} from "lucide-react"

export type NavItem = {
  title: string
  href: string
  icon: LucideIcon
  badge?: number
  shortcut?: string
}

export const operationsNav: NavItem[] = [
  { title: "Overview", href: "/", icon: LayoutGridIcon, shortcut: "G O" },
  { title: "Shipments", href: "/shipments", icon: PackageIcon, badge: 14, shortcut: "G S" },
  { title: "Messages", href: "/messages", icon: MessagesSquareIcon, badge: 3, shortcut: "G M" },
  { title: "Schedule", href: "/schedule", icon: CalendarDaysIcon, shortcut: "G C" },
]

export const systemNav: NavItem[] = [
  { title: "Settings", href: "/settings", icon: Settings2Icon, shortcut: "G ," },
  { title: "Editors", href: "/editors", icon: PenLineIcon },
  { title: "Component index", href: "/components", icon: ShapesIcon },
]

export const allNav = [...operationsNav, ...systemNav]
