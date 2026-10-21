"use client"

import { BracesIcon, CopyIcon } from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group"
import { toast } from "@/components/ui/toast"

const endpoint = "hooks.tidewater.port/v2/events"

const payloadLines: { text: string; highlight?: boolean }[] = [
  { text: "{" },
  { text: '  "event": "container.customs_hold",', highlight: true },
  { text: '  "occurred_at": "2026-10-20T09:15:42Z",' },
  { text: '  "container": "ONEU 887 300 1",' },
  { text: '  "vessel": { "name": "ONE Harmony", "imo": 9741372 },' },
  { text: '  "terminal": "Euromax",' },
  { text: '  "reason": "missing_certificate_of_origin"', highlight: true },
  { text: "}" },
]

const payload = payloadLines.map((line) => line.text).join("\n")

export function WebhooksPanel() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Webhooks</CardTitle>
        <CardDescription>Push terminal events to your TOS, ERP or Slack bridge.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <Field>
          <FieldLabel htmlFor="endpoint">Endpoint URL</FieldLabel>
          <InputGroup>
            <InputGroupAddon>
              <InputGroupText>https://</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput id="endpoint" defaultValue={endpoint} className="font-mono" />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-xs"
                aria-label="Copy endpoint"
                onClick={() => {
                  navigator.clipboard?.writeText(`https://${endpoint}`).catch(() => {})
                  toast.add({ title: "Endpoint copied" })
                }}
              >
                <CopyIcon />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <FieldDescription>Requests are signed with an HMAC-SHA256 header.</FieldDescription>
        </Field>

        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>
              <BracesIcon />
              container.customs_hold.json
            </CodeBlockTitle>
            <CodeBlockActions>
              <CodeBlockCopyButton value={payload} />
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockContent lineNumbers>
            {payloadLines.map((line, index) => (
              <CodeBlockLine key={index} variant={line.highlight ? "highlighted" : "default"}>
                {line.text}
              </CodeBlockLine>
            ))}
          </CodeBlockContent>
          <CodeBlockFooter className="text-xs">Sample payload · schema v2.3</CodeBlockFooter>
        </CodeBlock>
      </CardContent>
    </Card>
  )
}
