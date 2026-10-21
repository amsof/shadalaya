"use client"

import { Bar, BarChart, CartesianGrid, LabelList, XAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { dwellByTerminal } from "@/lib/data"

const chartConfig = {
  hours: { label: "Dwell (h)", color: "var(--chart-4)" },
} satisfies ChartConfig

export function DwellChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Dwell by terminal</CardTitle>
        <CardDescription>Average hours an import box waits</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <ChartContainer config={chartConfig} className="aspect-auto h-60 w-full">
          <BarChart data={dwellByTerminal} margin={{ top: 24 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="terminal" tickLine={false} axisLine={false} tickMargin={8} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
            <Bar dataKey="hours" fill="var(--color-hours)" radius={6}>
              <LabelList dataKey="hours" position="top" className="fill-foreground font-mono" fontSize={12} />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="text-sm leading-relaxed text-muted-foreground">
        Delta is 10 h above target after Crane 7 downtime.
      </CardFooter>
    </Card>
  )
}
