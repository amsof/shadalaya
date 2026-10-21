"use client"

import { Button } from "@/components/ui/button"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { toast } from "@/components/ui/toast"
import { StatusBadge } from "@/components/shipments/status-badge"
import type { Shipment } from "@/lib/data"

export function ShipmentSheet({
  shipment,
  open,
  onOpenChange,
}: {
  shipment: Shipment | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md">
        {shipment ? (
          <>
            <SheetHeader>
              <SheetTitle className="font-mono">{shipment.container}</SheetTitle>
              <SheetDescription>
                {shipment.id} · {shipment.carrier}
              </SheetDescription>
            </SheetHeader>
            <div className="flex flex-col gap-6 px-4">
              <StatusBadge status={shipment.status} />
              <Progress value={shipment.progress}>
                <ProgressLabel>
                  {shipment.origin} → {shipment.destination}
                </ProgressLabel>
                <ProgressValue className="ms-auto font-mono" />
              </Progress>
              <Separator />
              <dl className="grid grid-cols-2 gap-4 text-sm">
                <Detail label="Vessel" value={shipment.vessel} />
                <Detail label="ETA" value={shipment.eta} mono />
                <Detail label="Gross weight" value={`${shipment.weight.toFixed(1)} t`} mono />
                <Detail label="Carrier" value={shipment.carrier} />
              </dl>
            </div>
            <SheetFooter>
              <Button
                onClick={() =>
                  toast.add({
                    title: "Release requested",
                    description: `${shipment.container} sent to the release queue.`,
                    type: "success",
                  })
                }
              >
                Request release
              </Button>
              <SheetClose render={<Button variant="outline" />}>Close</SheetClose>
            </SheetFooter>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}

function Detail({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={mono ? "font-mono" : "font-medium"}>{value}</dd>
    </div>
  )
}
