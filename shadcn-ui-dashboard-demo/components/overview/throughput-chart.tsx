"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { throughput } from "@/lib/data"

const chartConfig = {
  imports: { label: "Imports (TEU)", color: "var(--chart-1)" },
  exports: { label: "Exports (TEU)", color: "var(--chart-2)" },
} satisfies ChartConfig

const terminals = [
  { label: "All terminals", value: "all" },
  { label: "North", value: "north" },
  { label: "Delta", value: "delta" },
  { label: "Euromax", value: "euromax" },
]

const terminalScale: Record<string, number> = { all: 1, north: 0.31, delta: 0.42, euromax: 0.27 }

export function ThroughputChart() {
  const [series, setSeries] = React.useState<string[]>(["imports", "exports"])
  const [terminal, setTerminal] = React.useState("all")

  const data = throughput.map((row) => ({
    month: row.month,
    imports: Math.round(row.imports * terminalScale[terminal]),
    exports: Math.round(row.exports * terminalScale[terminal]),
  }))

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Container throughput</CardTitle>
        <CardDescription>TEU handled per month, May – Oct 2026</CardDescription>
        <CardAction className="flex flex-wrap items-center gap-2">
          <ToggleGroup
            multiple
            variant="outline"
            size="sm"
            value={series}
            onValueChange={(value) => value.length && setSeries(value as string[])}
            aria-label="Visible series"
          >
            <ToggleGroupItem value="imports">Imports</ToggleGroupItem>
            <ToggleGroupItem value="exports">Exports</ToggleGroupItem>
          </ToggleGroup>
          <Select items={terminals} value={terminal} onValueChange={(value) => setTerminal(value as string)}>
            <SelectTrigger size="sm" aria-label="Terminal" className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Terminal</SelectLabel>
                {terminals.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="aspect-auto h-72 w-full">
          <AreaChart data={data} margin={{ left: 4, right: 12 }}>
            <defs>
              <linearGradient id="fillImports" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-imports)" stopOpacity={0.35} />
                <stop offset="95%" stopColor="var(--color-imports)" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="fillExports" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-exports)" stopOpacity={0.4} />
                <stop offset="95%" stopColor="var(--color-exports)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={44}
              tickFormatter={(value: number) => `${Math.round(value / 1000)}k`}
            />
            <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
            {series.includes("imports") && (
              <Area dataKey="imports" type="monotone" fill="url(#fillImports)" stroke="var(--color-imports)" strokeWidth={2} />
            )}
            {series.includes("exports") && (
              <Area dataKey="exports" type="monotone" fill="url(#fillExports)" stroke="var(--color-exports)" strokeWidth={2} />
            )}
            <ChartLegend content={<ChartLegendContent />} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
