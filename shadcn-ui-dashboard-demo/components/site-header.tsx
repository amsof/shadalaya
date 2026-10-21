"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BellIcon, MoonIcon, SearchIcon, SunIcon } from "lucide-react"

import { useAppPreferences } from "@/components/providers"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Toggle } from "@/components/ui/toggle"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { allNav } from "@/lib/navigation"

const resources = [
  { title: "Component index", href: "/components", description: "Where every shadcn/ui component lives in this console." },
  { title: "Berth schedule", href: "/schedule", description: "Calendar of confirmed and tentative windows." },
  { title: "Webhooks", href: "/settings", description: "Payload format for terminal event hooks." },
]

const notifications = [
  { title: "Customs hold on ONEU 887 300 1", description: "Inspection requested · 12 min ago" },
  { title: "Crane 7 back in service", description: "Night shift · 2 h ago" },
  { title: "Ever Gentle delayed 36 h", description: "Weather routing · 5 h ago" },
]

export function SiteHeader({ onOpenCommand }: { onOpenCommand: () => void }) {
  const pathname = usePathname()
  const { dark, setDark } = useAppPreferences()
  const current = allNav.find((item) => item.href === pathname)

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-background/90 px-4 backdrop-blur">
      <SidebarTrigger />
      <Separator orientation="vertical" className="h-4" />
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem className="hidden sm:inline-flex">
            <BreadcrumbLink render={<Link href="/" />}>Rotterdam</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator className="hidden sm:inline-flex" />
          <BreadcrumbItem>
            <BreadcrumbPage>{current?.title ?? "Overview"}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="ms-auto flex items-center gap-1">
        <NavigationMenu className="hidden lg:flex" align="end">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-80 gap-1 p-1">
                  {resources.map((resource) => (
                    <li key={resource.href + resource.title}>
                      <NavigationMenuLink render={<Link href={resource.href} />}>
                        <span className="flex flex-col gap-1">
                          <span className="text-sm font-medium">{resource.title}</span>
                          <span className="text-sm leading-snug text-muted-foreground">
                            {resource.description}
                          </span>
                        </span>
                      </NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>

        <Button variant="outline" onClick={onOpenCommand} className="text-muted-foreground">
          <SearchIcon data-icon="inline-start" />
          <span className="hidden md:inline">Search</span>
          <KbdGroup className="hidden md:inline-flex">
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
        </Button>

        <Popover>
          <PopoverTrigger render={<Button variant="ghost" size="icon" aria-label="Notifications" />}>
            <BellIcon />
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80">
            <PopoverHeader>
              <PopoverTitle>Notifications</PopoverTitle>
              <PopoverDescription>3 unread port events</PopoverDescription>
            </PopoverHeader>
            <ItemGroup>
              {notifications.map((notification) => (
                <Item key={notification.title} size="sm" variant="muted">
                  <ItemContent>
                    <ItemTitle>{notification.title}</ItemTitle>
                    <ItemDescription>{notification.description}</ItemDescription>
                  </ItemContent>
                </Item>
              ))}
            </ItemGroup>
          </PopoverContent>
        </Popover>

        <Tooltip>
          <TooltipTrigger
            render={
              <Toggle
                aria-label="Toggle dark mode"
                pressed={dark}
                onPressedChange={(pressed) => setDark(pressed)}
              />
            }
          >
            {dark ? <MoonIcon /> : <SunIcon />}
          </TooltipTrigger>
          <TooltipContent>{dark ? "Switch to light" : "Switch to dark"}</TooltipContent>
        </Tooltip>
      </div>
    </header>
  )
}
