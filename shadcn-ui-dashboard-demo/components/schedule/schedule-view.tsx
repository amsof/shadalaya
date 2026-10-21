"use client"

import * as React from "react"
import { format, isSameDay } from "date-fns"
import { CalendarX2Icon } from "lucide-react"

import { BookingDrawer, type NewBooking } from "@/components/schedule/booking-drawer"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { toast } from "@/components/ui/toast"
import { bookings as seedBookings } from "@/lib/data"

type Booking = {
  id: string
  date: Date
  vessel: string
  berth: string
  window: string
  status: string
}

const seed: Booking[] = seedBookings.map((booking, index) => ({
  id: `bk-${index}`,
  date: new Date(2026, 9, booking.day),
  vessel: booking.vessel,
  berth: booking.berth,
  window: booking.window,
  status: booking.status,
}))

export function ScheduleView() {
  const [bookings, setBookings] = React.useState<Booking[]>(seed)
  const [selected, setSelected] = React.useState<Date>(new Date(2026, 9, 20))

  const bookedDates = bookings.map((booking) => booking.date)
  const days = Array.from(
    new Map(bookings.map((booking) => [booking.date.toDateString(), booking.date])).values()
  ).sort((a, b) => a.getTime() - b.getTime())
  const selectedKey = selected.toDateString()

  function handleCreate(booking: NewBooking) {
    const start = 6
    const end = Math.min(start + booking.hours, 24)
    setBookings((previous) => [
      ...previous,
      {
        id: crypto.randomUUID(),
        date: booking.date,
        vessel: booking.vessel,
        berth: booking.berth,
        window: `${String(start).padStart(2, "0")}:00 – ${String(end).padStart(2, "0")}:00`,
        status: "Tentative",
      },
    ])
    setSelected(booking.date)
    toast.add({
      title: "Window requested",
      description: `${booking.vessel} · ${booking.berth} · ${format(booking.date, "d MMM")}${booking.pilot ? " · pilot ordered" : ""}`,
      type: "success",
    })
  }

  const dayBookings = bookings.filter((booking) => isSameDay(booking.date, selected))

  return (
    <div className="grid gap-4 lg:grid-cols-[auto_1fr]">
      <Card className="lg:w-fit">
        <CardHeader>
          <CardTitle>October 2026</CardTitle>
          <CardDescription>Highlighted days have berth windows</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <Calendar
            mode="single"
            required
            selected={selected}
            onSelect={setSelected}
            defaultMonth={new Date(2026, 9)}
            modifiers={{ booked: bookedDates }}
            modifiersClassNames={{ booked: "[&>button]:font-semibold [&>button]:underline [&>button]:decoration-signal [&>button]:decoration-2 [&>button]:underline-offset-4" }}
            className="rounded-lg border"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Berth agenda</CardTitle>
          <CardDescription>
            {dayBookings.length} window{dayBookings.length === 1 ? "" : "s"} on {format(selected, "EEEE d MMMM")}
          </CardDescription>
          <CardAction>
            <BookingDrawer key={selectedKey} defaultDate={selected} onCreate={handleCreate} />
          </CardAction>
        </CardHeader>
        <CardContent>
          {days.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <CalendarX2Icon />
                </EmptyMedia>
                <EmptyTitle>No windows booked</EmptyTitle>
                <EmptyDescription>Book a berth to start the schedule.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Accordion
              value={[selectedKey]}
              onValueChange={(value) => {
                const next = (value as string[]).at(-1)
                const match = days.find((day) => day.toDateString() === next)
                if (match) setSelected(match)
              }}
            >
              {days.map((day) => {
                const items = bookings.filter((booking) => isSameDay(booking.date, day))
                return (
                  <AccordionItem key={day.toDateString()} value={day.toDateString()}>
                    <AccordionTrigger>
                      <span className="flex items-center gap-3">
                        <span className="font-mono text-muted-foreground">{format(day, "dd MMM")}</span>
                        <span>{format(day, "EEEE")}</span>
                        <Badge variant="secondary">{items.length}</Badge>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className="flex flex-col divide-y">
                        {items.map((booking) => (
                          <li key={booking.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
                            <span className="font-mono text-sm">{booking.window}</span>
                            <span className="font-medium">{booking.vessel}</span>
                            <span className="text-muted-foreground">{booking.berth}</span>
                            <Badge
                              className="ms-auto"
                              variant={booking.status === "Tentative" ? "outline" : booking.status === "Working" ? "default" : "secondary"}
                            >
                              {booking.status}
                            </Badge>
                          </li>
                        ))}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                )
              })}
            </Accordion>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
