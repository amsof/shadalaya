"use client"

import { useRouter } from "next/navigation"
import { MoonIcon, PackagePlusIcon, PackageIcon } from "lucide-react"

import { useAppPreferences } from "@/components/providers"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import { toast } from "@/components/ui/toast"
import { shipments } from "@/lib/data"
import { allNav } from "@/lib/navigation"

export function CommandMenu({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const { dark, setDark } = useAppPreferences()

  const run = (action: () => void) => {
    onOpenChange(false)
    action()
  }

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <Command>
      <CommandInput placeholder="Search pages, shipments, actions…" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Navigate">
          {allNav.map((item) => (
            <CommandItem key={item.href} onSelect={() => run(() => router.push(item.href))}>
              <item.icon />
              {item.title}
              {item.shortcut ? <CommandShortcut>{item.shortcut}</CommandShortcut> : null}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Actions">
          <CommandItem
            onSelect={() =>
              run(() => {
                router.push("/shipments")
                toast.add({ title: "New shipment", description: "Use the New shipment button to open the form." })
              })
            }
          >
            <PackagePlusIcon />
            Create shipment
            <CommandShortcut>N</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(() => setDark(!dark))}>
            <MoonIcon />
            Toggle dark mode
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Shipments">
          {shipments.slice(0, 6).map((shipment) => (
            <CommandItem
              key={shipment.id}
              value={`${shipment.id} ${shipment.container} ${shipment.vessel}`}
              onSelect={() => run(() => router.push("/shipments"))}
            >
              <PackageIcon />
              <span className="font-mono">{shipment.id}</span>
              <span className="truncate text-muted-foreground">{shipment.vessel}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
      </Command>
    </CommandDialog>
  )
}
