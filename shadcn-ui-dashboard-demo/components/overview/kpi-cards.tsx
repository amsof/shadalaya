import { TrendingDownIcon, TrendingUpIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const kpis = [
  { label: "Vessels alongside", value: "23", delta: "+3", trend: "up", note: "vs. same time last week" },
  { label: "Crane moves / hour", value: "34.2", delta: "+6.1%", trend: "up", note: "Gross productivity, all terminals" },
  { label: "Avg. container dwell", value: "36 h", delta: "-4 h", trend: "down", note: "Import boxes, rolling 7 days" },
  { label: "Customs holds", value: "2", delta: "+1", trend: "warn", note: "Awaiting inspection slot" },
] as const

export function KpiCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((kpi) => (
        <Card key={kpi.label}>
          <CardHeader>
            <CardDescription>{kpi.label}</CardDescription>
            <CardTitle className="font-mono text-3xl font-medium tabular-nums">{kpi.value}</CardTitle>
            <CardAction>
              <Badge variant={kpi.trend === "warn" ? "destructive" : "secondary"}>
                {kpi.trend === "down" ? <TrendingDownIcon /> : <TrendingUpIcon />}
                {kpi.delta}
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter className="text-sm text-muted-foreground">{kpi.note}</CardFooter>
        </Card>
      ))}
    </div>
  )
}
