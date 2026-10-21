"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/toast"

const alerts = [
  { id: "holds", label: "Customs holds", description: "When a container is flagged for inspection.", defaultChecked: true },
  { id: "weather", label: "Weather advisories", description: "KNMI warnings at Beaufort 7 and above.", defaultChecked: true },
  { id: "delays", label: "ETA slips over 6 h", description: "Inbound vessels running late.", defaultChecked: false },
]

const channels = [
  { id: "app", label: "In-app", defaultChecked: true },
  { id: "email", label: "Email", defaultChecked: true },
  { id: "sms", label: "SMS", defaultChecked: false },
  { id: "vhf", label: "VHF relay", defaultChecked: false, disabled: true },
]

function hourLabel(hour: number) {
  return `${String(hour % 24).padStart(2, "0")}:00`
}

export function NotificationsForm() {
  const [quiet, setQuiet] = React.useState<number[]>([22, 30])

  return (
    <Card>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          toast.add({ title: "Notification preferences saved", type: "success" })
        }}
        className="flex flex-col gap-6"
      >
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>Decide what wakes you up on the night shift.</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <FieldSet>
              <FieldLegend>Alerts</FieldLegend>
              <FieldGroup>
                {alerts.map((alert) => (
                  <Field key={alert.id} orientation="horizontal">
                    <FieldContent>
                      <FieldLabel htmlFor={`alert-${alert.id}`}>{alert.label}</FieldLabel>
                      <FieldDescription>{alert.description}</FieldDescription>
                    </FieldContent>
                    <Switch id={`alert-${alert.id}`} defaultChecked={alert.defaultChecked} />
                  </Field>
                ))}
              </FieldGroup>
            </FieldSet>

            <FieldSeparator />

            <FieldSet>
              <FieldLegend>Channels</FieldLegend>
              <FieldDescription>VHF relay requires a harbour master licence.</FieldDescription>
              <FieldGroup className="grid gap-3 sm:grid-cols-2">
                {channels.map((channel) => (
                  <Field key={channel.id} orientation="horizontal" data-disabled={channel.disabled || undefined}>
                    <Checkbox
                      id={`channel-${channel.id}`}
                      defaultChecked={channel.defaultChecked}
                      disabled={channel.disabled}
                    />
                    <FieldLabel htmlFor={`channel-${channel.id}`} className="font-normal">
                      {channel.label}
                    </FieldLabel>
                  </Field>
                ))}
              </FieldGroup>
            </FieldSet>

            <FieldSeparator />

            <FieldSet>
              <FieldLegend>Shift digest</FieldLegend>
              <RadioGroup defaultValue="shift">
                {[
                  { value: "shift", label: "End of every shift" },
                  { value: "daily", label: "Once a day at 07:00" },
                  { value: "never", label: "Never" },
                ].map((option) => (
                  <Field key={option.value} orientation="horizontal">
                    <RadioGroupItem id={`digest-${option.value}`} value={option.value} />
                    <FieldLabel htmlFor={`digest-${option.value}`} className="font-normal">
                      {option.label}
                    </FieldLabel>
                  </Field>
                ))}
              </RadioGroup>
            </FieldSet>

            <FieldSeparator />

            <Field>
              <div className="flex items-center justify-between">
                <FieldLabel>Quiet hours</FieldLabel>
                <span className="font-mono text-sm text-muted-foreground">
                  {hourLabel(quiet[0])} – {hourLabel(quiet[1])}
                </span>
              </div>
              <Slider
                aria-label="Quiet hours"
                value={quiet}
                onValueChange={(value) => setQuiet(value as number[])}
                min={18}
                max={32}
                step={1}
              />
              <FieldDescription>Only customs holds break through quiet hours.</FieldDescription>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit">Save preferences</Button>
        </CardFooter>
      </form>
    </Card>
  )
}
