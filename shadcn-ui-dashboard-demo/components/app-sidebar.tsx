"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  AnchorIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  KeyboardIcon,
  LogOutIcon,
  MoreHorizontalIcon,
  PinOffIcon,
  PlusIcon,
  ShipIcon,
  UserIcon,
} from "lucide-react"

import { useAppPreferences } from "@/components/providers"
import { Avatar, AvatarBadge, AvatarFallback } from "@/components/ui/avatar"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { toast } from "@/components/ui/toast"
import { ports } from "@/lib/data"
import { operationsNav, systemNav, type NavItem } from "@/lib/navigation"

const watchlist = ["Maersk Halifax", "CMA CGM Tage", "ONE Harmony"]

export function AppSidebar() {
  const pathname = usePathname()
  const [filter, setFilter] = React.useState("")
  const [watchlistReady, setWatchlistReady] = React.useState(false)

  React.useEffect(() => {
    const timeout = setTimeout(() => setWatchlistReady(true), 1200)
    return () => clearTimeout(timeout)
  }, [])

  const matches = (item: NavItem) =>
    item.title.toLowerCase().includes(filter.trim().toLowerCase())

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/" />} tooltip="Tidewater">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                <ShipIcon />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="font-semibold">Tidewater</span>
                <span className="font-mono text-xs text-sidebar-foreground/60">
                  Port of Rotterdam
                </span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarInput
          aria-label="Filter navigation"
          placeholder="Filter navigation…"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="group-data-[collapsible=icon]:hidden"
        />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Operations</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {operationsNav.filter(matches).map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    render={<Link href={item.href} />}
                    isActive={pathname === item.href}
                    tooltip={item.title}
                  >
                    <item.icon />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                  {item.badge ? <SidebarMenuBadge>{item.badge}</SidebarMenuBadge> : null}
                </SidebarMenuItem>
              ))}

              <Collapsible defaultOpen render={<SidebarMenuItem />}>
                <CollapsibleTrigger
                  render={<SidebarMenuButton tooltip="Ports" className="group/ports" />}
                >
                  <AnchorIcon />
                  <span>Ports</span>
                  <ChevronRightIcon className="ms-auto transition-transform group-aria-expanded/ports:rotate-90 rtl:rotate-180" />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    {ports.slice(0, 4).map((port) => (
                      <SidebarMenuSubItem key={port.code}>
                        <SidebarMenuSubButton render={<Link href="/shipments" />}>
                          <span>{port.name}</span>
                          <span className="ms-auto font-mono text-xs text-sidebar-foreground/50">
                            {port.code}
                          </span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </Collapsible>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Watchlist</SidebarGroupLabel>
          <SidebarGroupAction
            title="Add vessel"
            onClick={() =>
              toast.add({ title: "Watchlist", description: "Pick a vessel from Shipments to pin it here." })
            }
          >
            <PlusIcon />
            <span className="sr-only">Add vessel</span>
          </SidebarGroupAction>
          <SidebarGroupContent>
            <SidebarMenu>
              {watchlistReady
                ? watchlist.map((vessel) => (
                    <SidebarMenuItem key={vessel}>
                      <SidebarMenuButton render={<Link href="/shipments" />} tooltip={vessel}>
                        <ShipIcon />
                        <span>{vessel}</span>
                      </SidebarMenuButton>
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<SidebarMenuAction showOnHover />}>
                          <MoreHorizontalIcon />
                          <span className="sr-only">More for {vessel}</span>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent side="right" align="start">
                          <DropdownMenuGroup>
                            <DropdownMenuItem
                              onClick={() => toast.add({ title: `${vessel} unpinned` })}
                            >
                              <PinOffIcon />
                              Unpin
                            </DropdownMenuItem>
                          </DropdownMenuGroup>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </SidebarMenuItem>
                  ))
                : watchlist.map((vessel) => (
                    <SidebarMenuItem key={vessel}>
                      <SidebarMenuSkeleton showIcon />
                    </SidebarMenuItem>
                  ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupLabel>System</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {systemNav.filter(matches).map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    render={<Link href={item.href} />}
                    isActive={pathname === item.href}
                    tooltip={item.title}
                  >
                    <item.icon />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <UserMenu />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

function UserMenu() {
  const { direction, setDirection, dark, setDark } = useAppPreferences()

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger render={<SidebarMenuButton size="lg" />}>
            <Avatar>
              <AvatarFallback>MJ</AvatarFallback>
              <AvatarBadge />
            </Avatar>
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="truncate font-medium">Marit Jansen</span>
              <span className="truncate text-xs text-sidebar-foreground/60">
                Duty harbour master
              </span>
            </span>
            <ChevronsUpDownIcon className="ms-auto" />
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-60">
            <DropdownMenuGroup>
              <DropdownMenuLabel>marit.jansen@tidewater.port</DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem render={<Link href="/settings" />}>
                <UserIcon />
                Profile
                <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() =>
                  toast.add({ title: "Shortcuts", description: "Press ⌘K anywhere to open the command palette." })
                }
              >
                <KeyboardIcon />
                Keyboard shortcuts
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuCheckboxItem checked={dark} onCheckedChange={(checked) => setDark(checked)}>
                Dark mode
              </DropdownMenuCheckboxItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>Layout direction</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuRadioGroup
                    value={direction}
                    onValueChange={(value) => setDirection(value as "ltr" | "rtl")}
                  >
                    <DropdownMenuRadioItem value="ltr">Left to right</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="rtl">Right to left</DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                variant="destructive"
                onClick={() => toast.add({ title: "Signed out", description: "This is a demo session." })}
              >
                <LogOutIcon />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
