import * as React from "react"
import { PlusIcon } from "lucide-react"

import { Button } from "@shadalaya/react"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@shadalaya/react"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@shadalaya/react"
import { Input } from "@shadalaya/react"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@shadalaya/react"
import { carriers, ports, type Shipment } from "#lib/data"

const containerPattern = /^[A-Z]{4}\s?\d{3}\s?\d{3}\s?\d$/

export function NewShipmentDialog({
  nextId,
  onCreate,
}: {
  nextId: string
  onCreate: (shipment: Shipment) => void
}) {
  const [open, setOpen] = React.useState(false)
  const [containerError, setContainerError] = React.useState<string | null>(null)
  const [carrier, setCarrier] = React.useState<string>(carriers[0])
  const [origin, setOrigin] = React.useState<string>(ports[3].name)
  const [destination, setDestination] = React.useState<string>(ports[0].name)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const container = String(form.get("container") ?? "").trim().toUpperCase()
    const vessel = String(form.get("vessel") ?? "").trim()
    const weight = Number(form.get("weight"))

    if (!containerPattern.test(container)) {
      setContainerError("Use the ISO 6346 format, e.g. MSKU 702 114 6.")
      return
    }

    onCreate({
      id: nextId,
      container,
      vessel: vessel || "Unassigned",
      origin,
      destination,
      carrier,
      status: "In transit",
      eta: "2026-11-10",
      weight: Number.isFinite(weight) && weight > 0 ? weight : 20,
      progress: 0,
    })
    setContainerError(null)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <PlusIcon data-icon="inline-start" />
        New shipment
      </DialogTrigger>
      <DialogContent className="gap-6 sm:max-w-lg">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Register a shipment</DialogTitle>
            <DialogDescription>
              Add an inbound or outbound box to the register. It will appear as in transit.
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
            <FieldGroup>
              <Field data-invalid={containerError ? true : undefined}>
                <FieldLabel htmlFor="container">Container number</FieldLabel>
                <Input
                  id="container"
                  name="container"
                  placeholder="MSKU 702 114 6"
                  className="font-mono uppercase"
                  aria-invalid={containerError ? true : undefined}
                  required
                />
                {containerError ? (
                  <FieldError>{containerError}</FieldError>
                ) : (
                  <FieldDescription>Owner code, serial number and check digit.</FieldDescription>
                )}
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="vessel">Vessel</FieldLabel>
                  <Input id="vessel" name="vessel" placeholder="Maersk Halifax" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="weight">Gross weight (t)</FieldLabel>
                  <Input id="weight" name="weight" type="number" step="0.1" min="0" placeholder="24.6" />
                </Field>
              </div>
              <Field>
                <FieldLabel>Carrier</FieldLabel>
                <Select value={carrier} onValueChange={(value) => setCarrier(value as string)}>
                  <SelectTrigger className="w-full" aria-label="Carrier">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {carriers.map((name) => (
                        <SelectItem key={name} value={name}>
                          {name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <PortSelect label="Origin" value={origin} onChange={setOrigin} />
                <PortSelect label="Destination" value={destination} onChange={setDestination} />
              </div>
            </FieldGroup>
          </DialogBody>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" type="button" />}>Cancel</DialogClose>
            <Button type="submit">Register</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function PortSelect({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <Select value={value} onValueChange={(next) => onChange(next as string)}>
        <SelectTrigger className="w-full" aria-label={label}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {ports.map((port) => (
              <SelectItem key={port.code} value={port.name}>
                {port.name}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  )
}
