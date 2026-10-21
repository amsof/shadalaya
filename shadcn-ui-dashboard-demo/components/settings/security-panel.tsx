"use client"

import * as React from "react"
import { ChevronDownIcon, LaptopIcon, ShieldCheckIcon, SmartphoneIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"

const DEMO_CODE = "246810"

const sessions = [
  { icon: LaptopIcon, title: "Control room workstation 3", description: "Rotterdam · active now", current: true },
  { icon: SmartphoneIcon, title: "iPhone 16 · Tidewater app", description: "Last seen 2 h ago", current: false },
]

export function SecurityPanel() {
  const [code, setCode] = React.useState("")
  const [status, setStatus] = React.useState<"idle" | "verifying" | "error" | "verified">("idle")

  function verify() {
    setStatus("verifying")
    setTimeout(() => {
      if (code === DEMO_CODE) {
        setStatus("verified")
        toast.add({ title: "Two-factor enabled", type: "success" })
      } else {
        setStatus("error")
      }
    }, 900)
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Two-factor authentication</CardTitle>
          <CardDescription>Required for anyone who can release containers.</CardDescription>
        </CardHeader>
        <CardContent>
          {status === "verified" ? (
            <Alert>
              <ShieldCheckIcon />
              <AlertTitle>Authenticator app linked</AlertTitle>
              <AlertDescription>You will be asked for a code on every new device.</AlertDescription>
            </Alert>
          ) : (
            <Field data-invalid={status === "error" || undefined}>
              <FieldLabel htmlFor="otp">Enter the 6-digit code from your authenticator</FieldLabel>
              <InputOTP
                id="otp"
                maxLength={6}
                value={code}
                onChange={(value) => {
                  setCode(value)
                  if (status === "error") setStatus("idle")
                }}
                aria-invalid={status === "error" || undefined}
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                </InputOTPGroup>
                <InputOTPSeparator />
                <InputOTPGroup>
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
              {status === "error" ? (
                <FieldError>That code did not match. Try again.</FieldError>
              ) : (
                <FieldDescription>
                  Demo code: <span className="font-mono">{DEMO_CODE}</span>
                </FieldDescription>
              )}
            </Field>
          )}
        </CardContent>
        {status !== "verified" && (
          <CardFooter className="justify-end border-t">
            <Button onClick={verify} disabled={code.length < 6 || status === "verifying"}>
              {status === "verifying" && <Spinner data-icon="inline-start" />}
              Verify code
            </Button>
          </CardFooter>
        )}
      </Card>

      <Card>
        <Collapsible>
          <CardHeader>
            <CardTitle>Active sessions</CardTitle>
            <CardDescription>Devices signed in to your account.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 pt-4">
            <CollapsibleTrigger render={<Button variant="outline" className="group/sessions w-fit" />}>
              Show {sessions.length} sessions
              <ChevronDownIcon
                data-icon="inline-end"
                className="transition-transform group-aria-expanded/sessions:rotate-180"
              />
            </CollapsibleTrigger>
            <CollapsibleContent>
              <ItemGroup className="gap-2">
                {sessions.map((session) => (
                  <Item key={session.title} variant="outline">
                    <ItemMedia variant="icon">
                      <session.icon />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{session.title}</ItemTitle>
                      <ItemDescription>{session.description}</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      {session.current ? (
                        <span className="text-sm text-muted-foreground">This device</span>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toast.add({ title: "Session revoked", description: session.title })}
                        >
                          Revoke
                        </Button>
                      )}
                    </ItemActions>
                  </Item>
                ))}
              </ItemGroup>
            </CollapsibleContent>
          </CardContent>
        </Collapsible>
      </Card>
    </div>
  )
}
