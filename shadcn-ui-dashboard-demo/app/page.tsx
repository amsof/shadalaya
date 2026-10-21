import { CloudLightningIcon } from "lucide-react"
import Link from "next/link"

import { DwellChart } from "@/components/overview/dwell-chart"
import { KpiCards } from "@/components/overview/kpi-cards"
import {
  ActivityFeed,
  BerthOccupancy,
  CustomsTrace,
} from "@/components/overview/operations-panels"
import { ThroughputChart } from "@/components/overview/throughput-chart"
import { VesselCarousel } from "@/components/overview/vessel-carousel"
import { PageHeader } from "@/components/page-header"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

export default function OverviewPage() {
  return (
    <>
      <PageHeader
        eyebrow="Tuesday 20 Oct · 09:48 CEST"
        title="Good morning, Marit"
        description="23 vessels alongside, 6 inbound on the Maas approach. Delta terminal is running behind after last night's crane outage."
      >
        <Button variant="outline" render={<Link href="/schedule" />} nativeButton={false}>
          Berth schedule
        </Button>
        <Button render={<Link href="/shipments" />} nativeButton={false}>
          Open shipments
        </Button>
      </PageHeader>

      <Alert>
        <CloudLightningIcon />
        <AlertTitle>Gale warning, North Sea — Beaufort 8 from 15:00</AlertTitle>
        <AlertDescription>
          Crane operations above 20 m/s wind will be suspended. Two departures may need to be re-sequenced.
        </AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline" render={<Link href="/schedule" />} nativeButton={false}>
            Review departures
          </Button>
        </AlertAction>
      </Alert>

      <KpiCards />

      <div className="grid gap-4 lg:grid-cols-3">
        <ThroughputChart />
        <DwellChart />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <VesselCarousel />
        <BerthOccupancy />
        <ActivityFeed />
      </div>

      <CustomsTrace />
    </>
  )
}
