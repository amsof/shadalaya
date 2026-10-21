"use client"

import {
  AnchorIcon,
  CheckIcon,
  CircleAlertIcon,
  ContainerIcon,
  FileSearchIcon,
  LoaderIcon,
  ShieldCheckIcon,
  TruckIcon,
  WrenchIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace"
import { berths } from "@/lib/data"

const activity = [
  { icon: AnchorIcon, title: "Berlin Express all fast", description: "Berth 2 · 06:12", tag: "Arrival" },
  { icon: ContainerIcon, title: "412 moves completed", description: "Maersk Halifax · Gang 1 & 2", tag: "Ops" },
  { icon: FileSearchIcon, title: "Inspection requested", description: "ONEU 887 300 1 · Customs", tag: "Hold" },
  { icon: WrenchIcon, title: "Crane 7 maintenance closed", description: "Delta terminal · Night shift", tag: "Asset" },
  { icon: TruckIcon, title: "Gate congestion easing", description: "Gate B · 14 min avg. turn", tag: "Gate" },
  { icon: AnchorIcon, title: "Pilot boarded Seoul Express", description: "Maas Center · 08:55", tag: "Arrival" },
  { icon: ContainerIcon, title: "Reefer alarm cleared", description: "Block C · Row 14", tag: "Ops" },
]

export function BerthOccupancy() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Berth occupancy</CardTitle>
        <CardDescription>Quay length in use, next 24 hours</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {berths.map((berth) => (
          <Progress key={berth.id} value={berth.occupancy}>
            <ProgressLabel>{berth.name}</ProgressLabel>
            <ProgressValue className="ms-auto font-mono" />
          </Progress>
        ))}
      </CardContent>
    </Card>
  )
}

export function ActivityFeed() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Port activity</CardTitle>
        <CardDescription>Latest events from all terminals</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-72 pe-3">
          <ItemGroup>
            {activity.map((event, index) => (
              <div key={event.title}>
                {index > 0 && <ItemSeparator />}
                <Item size="sm">
                  <ItemMedia variant="icon">
                    <event.icon />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{event.title}</ItemTitle>
                    <ItemDescription>{event.description}</ItemDescription>
                  </ItemContent>
                  <Badge variant={event.tag === "Hold" ? "destructive" : "outline"}>{event.tag}</Badge>
                </Item>
              </div>
            ))}
          </ItemGroup>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

export function CustomsTrace() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Customs pre-clearance agent</CardTitle>
        <CardDescription>Run #2291 · ONE Harmony manifest</CardDescription>
      </CardHeader>
      <CardContent>
        <Trace>
          <TraceLine>
            <TraceIcon>
              <CheckIcon />
            </TraceIcon>
            <TraceTitle>Parsed manifest (214 containers)</TraceTitle>
            <TraceDescription>1.2s</TraceDescription>
          </TraceLine>
          <TraceCollapsible>
            <TraceCollapsibleTrigger>
              <TraceLine>
                <TraceIcon>
                  <ShieldCheckIcon />
                </TraceIcon>
                <TraceTitle>Screened HS codes against sanctions lists</TraceTitle>
                <TraceDescription>3.8s</TraceDescription>
              </TraceLine>
            </TraceCollapsibleTrigger>
            <TraceCollapsibleContent>
              212 containers cleared automatically. 2 containers matched dual-use HS codes 8471.30 and
              8542.31 and were routed for document review.
            </TraceCollapsibleContent>
          </TraceCollapsible>
          <TraceLine status="error">
            <TraceIcon>
              <CircleAlertIcon />
            </TraceIcon>
            <TraceTitle>ONEU 887 300 1 — missing certificate of origin</TraceTitle>
          </TraceLine>
          <TraceLine status="running">
            <TraceIcon>
              <LoaderIcon className="animate-spin" />
            </TraceIcon>
            <TraceTitle>Requesting inspection slot from Douane</TraceTitle>
          </TraceLine>
          <TraceLine status="pending">
            <TraceIcon>
              <TruckIcon />
            </TraceIcon>
            <TraceTitle>Release to hinterland carriers</TraceTitle>
          </TraceLine>
        </Trace>
      </CardContent>
    </Card>
  )
}
