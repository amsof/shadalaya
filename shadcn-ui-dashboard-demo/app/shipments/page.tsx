import type { Metadata } from "next"

import { PageHeader } from "@/components/page-header"
import { ShipmentsView } from "@/components/shipments/shipments-view"

export const metadata: Metadata = { title: "Shipments · Tidewater" }

export default function ShipmentsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Register"
        title="Shipments"
        description="Every box moving through the port. Search, filter by carrier, right-click a row for quick actions, or open it for the full voyage record."
      />
      <ShipmentsView />
    </>
  )
}
