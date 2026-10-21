"use client"

import * as React from "react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"

const timezones = [
  { label: "Europe/Amsterdam (CEST)", value: "Europe/Amsterdam" },
  { label: "Europe/London (BST)", value: "Europe/London" },
  { label: "Asia/Singapore (SGT)", value: "Asia/Singapore" },
  { label: "America/Los_Angeles (PDT)", value: "America/Los_Angeles" },
]

export function ProfileForm() {
  const [saving, setSaving] = React.useState(false)
  const [timezone, setTimezone] = React.useState(timezones[0].value)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      toast.add({ title: "Profile saved", description: "Changes apply to your next shift.", type: "success" })
    }, 1200)
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>How you appear to planners, agents and pilots.</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <div className="flex items-center gap-4">
              <Avatar size="lg">
                <AvatarFallback>MJ</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="font-medium">Marit Jansen</span>
                <span className="text-sm text-muted-foreground">Duty harbour master · Shift A</span>
              </div>
            </div>
            <FieldSeparator />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="name">Full name</FieldLabel>
                <Input id="name" defaultValue="Marit Jansen" autoComplete="name" />
              </Field>
              <Field>
                <FieldLabel htmlFor="callsign">VHF call sign</FieldLabel>
                <Input id="callsign" defaultValue="HM-Alpha" className="font-mono" />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input id="email" type="email" defaultValue="marit.jansen@tidewater.port" autoComplete="email" />
              <FieldDescription>Used for shift hand-over reports.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel>Time zone</FieldLabel>
              <Select items={timezones} value={timezone} onValueChange={(value) => setTimezone(value as string)}>
                <SelectTrigger className="w-full" aria-label="Time zone">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {timezones.map((zone) => (
                      <SelectItem key={zone.value} value={zone.value}>
                        {zone.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="bio">Hand-over note</FieldLabel>
              <Textarea
                id="bio"
                defaultValue="Delta crane 7 back online 04:10. Watch wind on the Halifax departure."
              />
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end gap-2 border-t">
          <Button variant="outline" type="reset">
            Reset
          </Button>
          <Button type="submit" disabled={saving}>
            {saving && <Spinner data-icon="inline-start" />}
            {saving ? "Saving" : "Save profile"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
