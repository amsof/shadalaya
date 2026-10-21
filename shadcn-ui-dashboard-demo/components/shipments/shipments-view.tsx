"use client"

import * as React from "react"
import {
  ChevronDownIcon,
  CopyIcon,
  DownloadIcon,
  EyeIcon,
  MoreHorizontalIcon,
  PackageSearchIcon,
  SearchIcon,
  Trash2Icon,
  UploadIcon,
  XIcon,
} from "lucide-react"

import { NewShipmentDialog } from "@/components/shipments/new-shipment-dialog"
import { ShipmentSheet } from "@/components/shipments/shipment-sheet"
import { StatusBadge } from "@/components/shipments/status-badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group"
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@/components/ui/menubar"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Progress } from "@/components/ui/progress"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"
import { carriers, shipments as seedShipments, type Shipment } from "@/lib/data"
import { cn } from "@/lib/utils"

const statusTabs = [
  { value: "all", label: "All" },
  { value: "In transit", label: "In transit" },
  { value: "At berth", label: "At berth" },
  { value: "exceptions", label: "Exceptions" },
  { value: "Delivered", label: "Delivered" },
]

function pageNumbers(current: number, total: number): (number | null)[] {
  if (total <= 5) return Array.from({ length: total }, (_, index) => index + 1)
  const pages = new Set([1, current - 1, current, current + 1, total].filter((n) => n >= 1 && n <= total))
  const sorted = [...pages].sort((a, b) => a - b)
  return sorted.flatMap((n, index) => (index > 0 && n - sorted[index - 1] > 1 ? [null, n] : [n]))
}

export function ShipmentsView() {
  const [rows, setRows] = React.useState<Shipment[]>(seedShipments)
  const [query, setQuery] = React.useState("")
  const [carrierFilter, setCarrierFilter] = React.useState<string[]>([])
  const [statusTab, setStatusTab] = React.useState("all")
  const [selected, setSelected] = React.useState<Set<string>>(new Set())
  const [pageSize, setPageSize] = React.useState(8)
  const [page, setPage] = React.useState(1)
  const [showWeight, setShowWeight] = React.useState(true)
  const [showProgress, setShowProgress] = React.useState(true)
  const [density, setDensity] = React.useState("comfortable")
  const [detail, setDetail] = React.useState<Shipment | null>(null)
  const [detailOpen, setDetailOpen] = React.useState(false)
  const [pendingDelete, setPendingDelete] = React.useState<Shipment[] | null>(null)
  const carrierAnchor = useComboboxAnchor()

  const filtered = rows.filter((row) => {
    const text = `${row.id} ${row.container} ${row.vessel} ${row.origin} ${row.destination}`.toLowerCase()
    const matchesQuery = text.includes(query.trim().toLowerCase())
    const matchesCarrier = carrierFilter.length === 0 || carrierFilter.includes(row.carrier)
    const matchesStatus =
      statusTab === "all" ||
      (statusTab === "exceptions"
        ? row.status === "Customs hold" || row.status === "Delayed"
        : row.status === statusTab)
    return matchesQuery && matchesCarrier && matchesStatus
  })

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const allVisibleSelected = visible.length > 0 && visible.every((row) => selected.has(row.id))
  const someVisibleSelected = visible.some((row) => selected.has(row.id))

  function resetFilters() {
    setQuery("")
    setCarrierFilter([])
    setStatusTab("all")
    setPage(1)
  }

  function toggleRow(id: string, checked: boolean) {
    setSelected((previous) => {
      const next = new Set(previous)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
  }

  function toggleAllVisible(checked: boolean) {
    setSelected((previous) => {
      const next = new Set(previous)
      for (const row of visible) {
        if (checked) next.add(row.id)
        else next.delete(row.id)
      }
      return next
    })
  }

  function openDetail(row: Shipment) {
    setDetail(row)
    setDetailOpen(true)
  }

  function copyContainer(row: Shipment) {
    navigator.clipboard?.writeText(row.container).catch(() => {})
    toast.add({ title: "Copied", description: row.container })
  }

  function confirmDelete() {
    if (!pendingDelete) return
    const ids = new Set(pendingDelete.map((row) => row.id))
    setRows((previous) => previous.filter((row) => !ids.has(row.id)))
    setSelected((previous) => new Set([...previous].filter((id) => !ids.has(id))))
    toast.add({
      title: pendingDelete.length === 1 ? "Shipment cancelled" : `${pendingDelete.length} shipments cancelled`,
      type: "success",
    })
    setPendingDelete(null)
  }

  function exportCsv(scope: "all" | "selected") {
    const count = scope === "all" ? filtered.length : selected.size
    toast.add({ title: "Export started", description: `${count} rows will download as CSV.`, type: "info" })
  }

  const nextId = `SHP-${4021 + rows.length + 20}`
  const cellPadding = density === "compact" ? "py-1" : "py-3"

  return (
    <>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Menubar>
          <MenubarMenu>
            <MenubarTrigger>File</MenubarTrigger>
            <MenubarContent>
              <MenubarGroup>
                <MenubarItem onClick={() => toast.add({ title: "Use the New shipment button" })}>
                  New shipment <MenubarShortcut>⌘N</MenubarShortcut>
                </MenubarItem>
                <MenubarItem onClick={() => toast.add({ title: "Import", description: "Drop a BAPLIE or CSV file." })}>
                  Import manifest…
                </MenubarItem>
                <MenubarSub>
                  <MenubarSubTrigger>Export</MenubarSubTrigger>
                  <MenubarSubContent>
                    <MenubarItem onClick={() => exportCsv("all")}>All filtered rows</MenubarItem>
                    <MenubarItem disabled={selected.size === 0} onClick={() => exportCsv("selected")}>
                      Selected rows
                    </MenubarItem>
                  </MenubarSubContent>
                </MenubarSub>
              </MenubarGroup>
              <MenubarSeparator />
              <MenubarGroup>
                <MenubarItem
                  variant="destructive"
                  disabled={selected.size === 0}
                  onClick={() => setPendingDelete(rows.filter((row) => selected.has(row.id)))}
                >
                  Cancel selected <MenubarShortcut>⌫</MenubarShortcut>
                </MenubarItem>
              </MenubarGroup>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>View</MenubarTrigger>
            <MenubarContent>
              <MenubarGroup>
                <MenubarCheckboxItem checked={showWeight} onCheckedChange={(checked) => setShowWeight(checked)}>
                  Weight column
                </MenubarCheckboxItem>
                <MenubarCheckboxItem checked={showProgress} onCheckedChange={(checked) => setShowProgress(checked)}>
                  Voyage progress
                </MenubarCheckboxItem>
              </MenubarGroup>
              <MenubarSeparator />
              <MenubarRadioGroup value={density} onValueChange={(value) => setDensity(value as string)}>
                <MenubarRadioItem value="comfortable">Comfortable</MenubarRadioItem>
                <MenubarRadioItem value="compact">Compact</MenubarRadioItem>
              </MenubarRadioGroup>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>Help</MenubarTrigger>
            <MenubarContent>
              <MenubarGroup>
                <MenubarItem onClick={() => toast.add({ title: "Tip", description: "Right-click any row for quick actions." })}>
                  Row shortcuts
                </MenubarItem>
              </MenubarGroup>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>

        <div className="flex flex-wrap items-center gap-2">
          <ButtonGroup>
            <Button variant="outline" onClick={() => exportCsv("all")}>
              <DownloadIcon data-icon="inline-start" />
              Export
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="outline" size="icon" aria-label="More export options" />}>
                <ChevronDownIcon />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => exportCsv("selected")} disabled={selected.size === 0}>
                    Export selected ({selected.size})
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => toast.add({ title: "Import", description: "Drop a BAPLIE or CSV file." })}>
                    <UploadIcon />
                    Import manifest
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </ButtonGroup>
          <NewShipmentDialog
            nextId={nextId}
            onCreate={(shipment) => {
              setRows((previous) => [shipment, ...previous])
              resetFilters()
              toast.add({ title: "Shipment registered", description: shipment.container, type: "success" })
            }}
          />
        </div>
      </div>

      <Card className="gap-0 py-0">
        <CardContent className="flex flex-col gap-3 border-b p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <InputGroup className="md:max-w-xs">
              <InputGroupAddon>
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput
                aria-label="Search shipments"
                placeholder="Container, vessel, port…"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setPage(1)
                }}
              />
              {query ? (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton size="icon-xs" aria-label="Clear search" onClick={() => setQuery("")}>
                    <XIcon />
                  </InputGroupButton>
                </InputGroupAddon>
              ) : (
                <InputGroupAddon align="inline-end">
                  <InputGroupText className="font-mono">{filtered.length}</InputGroupText>
                </InputGroupAddon>
              )}
            </InputGroup>

            <Combobox
              items={carriers as unknown as string[]}
              multiple
              value={carrierFilter}
              onValueChange={(value) => {
                setCarrierFilter(value as string[])
                setPage(1)
              }}
            >
              <ComboboxChips ref={carrierAnchor} className="md:max-w-md md:flex-1">
                <ComboboxValue>
                  {(values: string[]) => (
                    <React.Fragment>
                      {values.map((value) => (
                        <ComboboxChip key={value}>{value}</ComboboxChip>
                      ))}
                      <ComboboxChipsInput
                        aria-label="Filter by carrier"
                        placeholder={values.length ? "" : "Filter by carrier…"}
                      />
                    </React.Fragment>
                  )}
                </ComboboxValue>
              </ComboboxChips>
              <ComboboxContent anchor={carrierAnchor}>
                <ComboboxEmpty>No carriers found.</ComboboxEmpty>
                <ComboboxList>
                  {(item: string) => (
                    <ComboboxItem key={item} value={item}>
                      {item}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>

          <Tabs
            value={statusTab}
            onValueChange={(value) => {
              setStatusTab(value as string)
              setPage(1)
            }}
          >
            <TabsList variant="line" className="max-w-full overflow-x-auto">
              {statusTabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </CardContent>

        {visible.length === 0 ? (
          <Empty className="py-16">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <PackageSearchIcon />
              </EmptyMedia>
              <EmptyTitle>No shipments match</EmptyTitle>
              <EmptyDescription>Try a different container number, or clear the carrier and status filters.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" onClick={resetFilters}>
                Clear filters
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <Table>
            <TableCaption className="sr-only">Shipment register</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10 ps-4">
                  <Checkbox
                    aria-label="Select all visible rows"
                    checked={allVisibleSelected}
                    indeterminate={someVisibleSelected && !allVisibleSelected}
                    onCheckedChange={(checked) => toggleAllVisible(checked)}
                  />
                </TableHead>
                <TableHead>Container</TableHead>
                <TableHead className="hidden md:table-cell">Vessel</TableHead>
                <TableHead className="hidden lg:table-cell">Route</TableHead>
                <TableHead>Status</TableHead>
                {showProgress && <TableHead className="hidden xl:table-cell">Voyage</TableHead>}
                {showWeight && <TableHead className="hidden sm:table-cell text-end">Weight</TableHead>}
                <TableHead className="hidden sm:table-cell">ETA</TableHead>
                <TableHead className="w-12">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((row) => (
                <ContextMenu key={row.id}>
                  <ContextMenuTrigger
                    render={<TableRow data-state={selected.has(row.id) ? "selected" : undefined} />}
                  >
                    <TableCell className={cn("ps-4", cellPadding)}>
                      <Checkbox
                        aria-label={`Select ${row.container}`}
                        checked={selected.has(row.id)}
                        onCheckedChange={(checked) => toggleRow(row.id, checked)}
                      />
                    </TableCell>
                    <TableCell className={cellPadding}>
                      <button
                        type="button"
                        onClick={() => openDetail(row)}
                        className="flex flex-col text-start hover:underline"
                      >
                        <span className="font-mono font-medium">{row.container}</span>
                        <span className="text-xs text-muted-foreground">{row.carrier}</span>
                      </button>
                    </TableCell>
                    <TableCell className={cn("hidden md:table-cell", cellPadding)}>{row.vessel}</TableCell>
                    <TableCell className={cn("hidden lg:table-cell text-muted-foreground", cellPadding)}>
                      {row.origin} → {row.destination}
                    </TableCell>
                    <TableCell className={cellPadding}>
                      <StatusBadge status={row.status} />
                    </TableCell>
                    {showProgress && (
                      <TableCell className={cn("hidden xl:table-cell", cellPadding)}>
                        <div className="flex items-center gap-2">
                          <Progress
                            value={row.progress}
                            aria-label={`Voyage progress for ${row.container}`}
                            className="w-24"
                          />
                          <span className="font-mono text-xs text-muted-foreground">{row.progress}%</span>
                        </div>
                      </TableCell>
                    )}
                    {showWeight && (
                      <TableCell className={cn("hidden sm:table-cell text-end font-mono", cellPadding)}>
                        {row.weight.toFixed(1)} t
                      </TableCell>
                    )}
                    <TableCell className={cn("hidden sm:table-cell font-mono text-sm", cellPadding)}>
                      {row.eta}
                    </TableCell>
                    <TableCell className={cellPadding}>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${row.container}`} />}
                        >
                          <MoreHorizontalIcon />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuGroup>
                            <DropdownMenuItem onClick={() => openDetail(row)}>
                              <EyeIcon />
                              View details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => copyContainer(row)}>
                              <CopyIcon />
                              Copy container no.
                            </DropdownMenuItem>
                          </DropdownMenuGroup>
                          <DropdownMenuSeparator />
                          <DropdownMenuGroup>
                            <DropdownMenuItem variant="destructive" onClick={() => setPendingDelete([row])}>
                              <Trash2Icon />
                              Cancel shipment
                            </DropdownMenuItem>
                          </DropdownMenuGroup>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </ContextMenuTrigger>
                  <ContextMenuContent>
                    <ContextMenuGroup>
                      <ContextMenuItem onClick={() => openDetail(row)}>
                        <EyeIcon />
                        View details
                        <ContextMenuShortcut>↵</ContextMenuShortcut>
                      </ContextMenuItem>
                      <ContextMenuItem onClick={() => copyContainer(row)}>
                        <CopyIcon />
                        Copy container no.
                        <ContextMenuShortcut>⌘C</ContextMenuShortcut>
                      </ContextMenuItem>
                      <ContextMenuItem onClick={() => toggleRow(row.id, !selected.has(row.id))}>
                        {selected.has(row.id) ? "Deselect row" : "Select row"}
                      </ContextMenuItem>
                    </ContextMenuGroup>
                    <ContextMenuSeparator />
                    <ContextMenuGroup>
                      <ContextMenuItem variant="destructive" onClick={() => setPendingDelete([row])}>
                        <Trash2Icon />
                        Cancel shipment
                      </ContextMenuItem>
                    </ContextMenuGroup>
                  </ContextMenuContent>
                </ContextMenu>
              ))}
            </TableBody>
          </Table>
        )}

        <CardFooter className="flex flex-col gap-3 border-t p-4 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <label htmlFor="page-size">Rows per page</label>
            <NativeSelect
              id="page-size"
              size="sm"
              value={String(pageSize)}
              onChange={(event) => {
                setPageSize(Number(event.target.value))
                setPage(1)
              }}
            >
              <NativeSelectOption value="5">5</NativeSelectOption>
              <NativeSelectOption value="8">8</NativeSelectOption>
              <NativeSelectOption value="20">20</NativeSelectOption>
            </NativeSelect>
            <span>
              {selected.size > 0 ? `${selected.size} selected · ` : ""}
              {filtered.length} total
            </span>
          </div>
          <Pagination className="mx-0 w-auto">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  aria-disabled={currentPage === 1}
                  className={cn(currentPage === 1 && "pointer-events-none opacity-50")}
                  onClick={(event) => {
                    event.preventDefault()
                    setPage(Math.max(1, currentPage - 1))
                  }}
                />
              </PaginationItem>
              {pageNumbers(currentPage, pageCount).map((number, index) =>
                number === null ? (
                  <PaginationItem key={`ellipsis-${index}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={number}>
                    <PaginationLink
                      href="#"
                      isActive={number === currentPage}
                      onClick={(event) => {
                        event.preventDefault()
                        setPage(number)
                      }}
                    >
                      {number}
                    </PaginationLink>
                  </PaginationItem>
                )
              )}
              <PaginationItem>
                <PaginationNext
                  href="#"
                  aria-disabled={currentPage === pageCount}
                  className={cn(currentPage === pageCount && "pointer-events-none opacity-50")}
                  onClick={(event) => {
                    event.preventDefault()
                    setPage(Math.min(pageCount, currentPage + 1))
                  }}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </CardFooter>
      </Card>

      <ShipmentSheet shipment={detail} open={detailOpen} onOpenChange={setDetailOpen} />

      <AlertDialog open={pendingDelete !== null} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia>
              <Trash2Icon />
            </AlertDialogMedia>
            <AlertDialogTitle>
              Cancel {pendingDelete?.length === 1 ? pendingDelete[0].container : `${pendingDelete?.length ?? 0} shipments`}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              The booking is released and the carrier is notified. Customs declarations already filed stay on record.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep shipment</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmDelete}>
              Cancel shipment
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
