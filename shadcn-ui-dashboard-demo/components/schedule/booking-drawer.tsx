"use client"

import * as React from "react"
import { format } from "date-fns"
import { CalendarIcon, PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"

export type NewBooking = {
  date: Date
  vessel: string
  berth: string
  hours: number
  pilot: boolean
}

const berthOptions = [
  { value: "Berth 1", description: "North · 400 m · max draft 16.5 m" },
  { value: "Berth 2", description: "North · 350 m · max draft 15 m" },
  { value: "Berth 7", description: "Euromax · 420 m · max draft 17 m" },
]

export function BookingDrawer({
  defaultDate,
  onCreate,
}: {
  defaultDate: Date
  onCreate: (booking: NewBooking) => void
}) {
  const [open, setOpen] = React.useState(false)
  const [date, setDate] = React.useState<Date>(defaultDate)
  const [hours, setHours] = React.useState(10)
  const [berth, setBerth] = React.useState(berthOptions[0].value)
  const [pilot, setPilot] = React.useState(true)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const vessel = String(new FormData(event.currentTarget).get("vessel") ?? "").trim()
    if (!vessel) return
    onCreate({ date, vessel, berth, hours, pilot })
    setOpen(false)
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="right">
      <DrawerTrigger render={<Button />}>
        <PlusIcon data-icon="inline-start" />
        Book a berth
      </DrawerTrigger>
      <DrawerContent>
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <DrawerHeader>
            <DrawerTitle>Book a berth window</DrawerTitle>
            <DrawerDescription>Tentative bookings are confirmed by the berth planner within 2 hours.</DrawerDescription>
          </DrawerHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="booking-vessel">Vessel</FieldLabel>
                <Input id="booking-vessel" name="vessel" placeholder="e.g. MSC Aurora" required />
              </Field>

              <Field>
                <FieldLabel>Arrival date</FieldLabel>
                <Popover>
                  <PopoverTrigger
                    render={<Button variant="outline" type="button" className="w-full justify-start font-normal" />}
                  >
                    <CalendarIcon data-icon="inline-start" />
                    {format(date, "EEEE d MMMM yyyy")}
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={(next) => next && setDate(next)}
                      defaultMonth={date}
                    />
                  </PopoverContent>
                </Popover>
              </Field>

              <Field>
                <div className="flex items-center justify-between">
                  <FieldLabel>Window length</FieldLabel>
                  <span className="font-mono text-sm text-muted-foreground">{hours} h</span>
                </div>
                <Slider
                  aria-label="Window length in hours"
                  value={hours}
                  onValueChange={(value) => setHours(value as number)}
                  min={2}
                  max={24}
                  step={1}
                />
                <FieldDescription>Include lashing and bunkering time.</FieldDescription>
              </Field>

              <FieldSet>
                <FieldLegend variant="label">Berth</FieldLegend>
                <RadioGroup value={berth} onValueChange={(value) => setBerth(value as string)}>
                  {berthOptions.map((option) => (
                    <FieldLabel key={option.value} htmlFor={`berth-${option.value}`}>
                      <Field orientation="horizontal">
                        <FieldContent>
                          <FieldTitle>{option.value}</FieldTitle>
                          <FieldDescription>{option.description}</FieldDescription>
                        </FieldContent>
                        <RadioGroupItem id={`berth-${option.value}`} value={option.value} />
                      </Field>
                    </FieldLabel>
                  ))}
                </RadioGroup>
              </FieldSet>

              <div className="flex items-center justify-between gap-4 rounded-lg border p-3">
                <Label htmlFor="booking-pilot" className="flex flex-col items-start gap-1">
                  <span>Compulsory pilotage</span>
                  <span className="text-sm font-normal text-muted-foreground">Vessels over 75 m LOA</span>
                </Label>
                <Switch id="booking-pilot" checked={pilot} onCheckedChange={(checked) => setPilot(checked)} />
              </div>

              <Field>
                <FieldLabel htmlFor="booking-notes">Notes for the planner</FieldLabel>
                <Textarea id="booking-notes" name="notes" placeholder="Hazardous cargo, reefer plugs, crane split…" />
              </Field>
            </FieldGroup>
          </div>
          <DrawerFooter>
            <Button type="submit">Request window</Button>
            <DrawerClose render={<Button variant="outline" type="button" />}>Cancel</DrawerClose>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  )
}
