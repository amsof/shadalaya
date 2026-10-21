"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowUpRightIcon, SearchIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { componentIndex } from "@/lib/data"

const pages = ["All", "Shell", "Overview", "Shipments", "Messages", "Schedule", "Settings"]

export function ComponentIndex() {
  const [query, setQuery] = React.useState("")
  const [page, setPage] = React.useState("All")

  const rows = componentIndex.filter(
    (entry) =>
      (page === "All" || entry.page === page) &&
      `${entry.name} ${entry.usage}`.toLowerCase().includes(query.trim().toLowerCase())
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <InputGroup className="lg:max-w-xs">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            aria-label="Search components"
            placeholder="Search components…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupText className="font-mono">{rows.length}</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
        <ToggleGroup
          variant="outline"
          size="sm"
          value={[page]}
          onValueChange={(value) => value[0] && setPage(value[0] as string)}
          aria-label="Filter by page"
          className="flex-wrap"
        >
          {pages.map((name) => (
            <ToggleGroupItem key={name} value={name}>
              {name}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <Card className="py-0">
        <Table>
          <TableCaption className="pb-4">
            {componentIndex.length} shadcn/ui components, each used in a real workflow.
          </TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead className="ps-4">Component</TableHead>
              <TableHead>Where</TableHead>
              <TableHead className="hidden md:table-cell">Used for</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">Open</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((entry) => (
              <TableRow key={entry.name}>
                <TableCell className="ps-4 font-medium">{entry.name}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{entry.page}</Badge>
                </TableCell>
                <TableCell className="hidden text-muted-foreground md:table-cell">{entry.usage}</TableCell>
                <TableCell>
                  <Link
                    href={entry.route}
                    aria-label={`Open ${entry.name} on ${entry.page}`}
                    className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <ArrowUpRightIcon className="size-4" />
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
