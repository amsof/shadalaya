"use client"

import * as React from "react"
import {
  ArrowUpIcon,
  DownloadIcon,
  FileTextIcon,
  PaperclipIcon,
  PhoneIcon,
  XIcon,
} from "lucide-react"

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment"
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Bubble, BubbleContent, BubbleReactions } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import { Kbd } from "@/components/ui/kbd"
import { Marker, MarkerContent } from "@/components/ui/marker"
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from "@/components/ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"
import { toast } from "@/components/ui/toast"
import type { ChatMessage, Conversation } from "@/lib/data"

type DraftAttachment = { name: string; meta: string; state: "uploading" | "done" }

const replies = [
  "Works for me. I'll let the Tage's agent know about Berth 7.",
  "Copy that — gangs are reassigned.",
  "Noted. I'll update the berth plan before the 10:00 call.",
]

function timeNow() {
  return new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
}

export function ChatThread({
  conversation,
  initial,
}: {
  conversation: Conversation
  initial: ChatMessage[]
}) {
  const [messages, setMessages] = React.useState<ChatMessage[]>(initial)
  const [draft, setDraft] = React.useState("")
  const [attachment, setAttachment] = React.useState<DraftAttachment | null>(null)
  const [typing, setTyping] = React.useState(false)
  const replyIndex = React.useRef(0)

  React.useEffect(() => {
    if (attachment?.state !== "uploading") return
    const timeout = setTimeout(() => setAttachment((current) => current && { ...current, state: "done" }), 1600)
    return () => clearTimeout(timeout)
  }, [attachment?.state])

  function send() {
    const text = draft.trim()
    if (!text && attachment?.state !== "done") return

    setMessages((previous) => [
      ...previous,
      {
        id: crypto.randomUUID(),
        author: "me",
        text,
        time: timeNow(),
        attachment: attachment ? { name: attachment.name, meta: attachment.meta } : undefined,
      },
    ])
    setDraft("")
    setAttachment(null)
    setTyping(true)

    setTimeout(() => {
      setTyping(false)
      setMessages((previous) => [
        ...previous,
        {
          id: crypto.randomUUID(),
          author: "them",
          name: conversation.name,
          text: replies[replyIndex.current++ % replies.length],
          time: timeNow(),
        },
      ])
    }, 1800)
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-14 shrink-0 items-center gap-3 border-b px-4">
        <div className="flex min-w-0 flex-col">
          <h2 className="truncate text-sm font-semibold">{conversation.name}</h2>
          <p className="truncate text-xs text-muted-foreground">{conversation.role}</p>
        </div>
        <AvatarGroup className="ms-auto hidden sm:flex">
          <Avatar size="sm">
            <AvatarFallback>{conversation.initials}</AvatarFallback>
          </Avatar>
          <Avatar size="sm">
            <AvatarFallback>MJ</AvatarFallback>
          </Avatar>
          <AvatarGroupCount className="size-6 text-xs">+2</AvatarGroupCount>
        </AvatarGroup>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Call on VHF"
          className="ms-auto sm:ms-0"
          onClick={() => toast.add({ title: "Calling", description: `${conversation.name} on VHF ch. 14` })}
        >
          <PhoneIcon />
        </Button>
      </div>

      <MessageScrollerProvider autoScroll>
        <MessageScroller className="flex-1">
          <MessageScrollerViewport>
            <MessageScrollerContent className="p-4">
              {messages.map((message) => (
                <MessageScrollerItem
                  key={message.id}
                  messageId={message.id}
                  scrollAnchor={message.author === "me"}
                >
                  {message.author === "system" ? (
                    <Marker variant="separator">
                      <MarkerContent>{message.text}</MarkerContent>
                    </Marker>
                  ) : (
                    <ChatRow message={message} initials={conversation.initials} />
                  )}
                </MessageScrollerItem>
              ))}
              {typing && (
                <MessageScrollerItem messageId="typing">
                  <Marker>
                    <MarkerContent className="shimmer">{conversation.name} is typing…</MarkerContent>
                  </Marker>
                </MessageScrollerItem>
              )}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>

      <form
        className="shrink-0 border-t p-3"
        onSubmit={(event) => {
          event.preventDefault()
          send()
        }}
      >
        <InputGroup>
          {attachment && (
            <InputGroupAddon align="block-start">
              <AttachmentGroup>
                <Attachment size="sm" state={attachment.state}>
                  <AttachmentMedia variant="icon">
                    <FileTextIcon />
                  </AttachmentMedia>
                  <AttachmentContent>
                    <AttachmentTitle>{attachment.name}</AttachmentTitle>
                    <AttachmentDescription>
                      {attachment.state === "uploading" ? "Uploading…" : attachment.meta}
                    </AttachmentDescription>
                  </AttachmentContent>
                  <AttachmentActions>
                    <AttachmentAction aria-label="Remove attachment" onClick={() => setAttachment(null)}>
                      <XIcon />
                    </AttachmentAction>
                  </AttachmentActions>
                </Attachment>
              </AttachmentGroup>
            </InputGroupAddon>
          )}
          <InputGroupTextarea
            aria-label={`Message ${conversation.name}`}
            placeholder={`Message ${conversation.name}…`}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing || event.keyCode === 229) return
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault()
                send()
              }
            }}
            className="min-h-12"
          />
          <InputGroupAddon align="block-end">
            <InputGroupButton
              variant="ghost"
              size="icon-sm"
              aria-label="Attach file"
              onClick={() =>
                setAttachment({ name: "berth-plan-20-oct.xlsx", meta: "XLSX · 312 KB", state: "uploading" })
              }
            >
              <PaperclipIcon />
            </InputGroupButton>
            <InputGroupText className="hidden sm:flex">
              <Kbd>Enter</Kbd> to send
            </InputGroupText>
            <InputGroupButton
              type="submit"
              variant="default"
              size="icon-sm"
              className="ms-auto"
              aria-label="Send message"
              disabled={!draft.trim() && attachment?.state !== "done"}
            >
              <ArrowUpIcon />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </div>
  )
}

function ChatRow({ message, initials }: { message: ChatMessage; initials: string }) {
  const mine = message.author === "me"
  return (
    <Message align={mine ? "end" : "start"}>
      {!mine && (
        <MessageAvatar>
          <Avatar>
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        </MessageAvatar>
      )}
      <MessageContent>
        {!mine && <MessageHeader>{message.name}</MessageHeader>}
        {message.text && (
          <Bubble variant={mine ? "default" : "secondary"} align={mine ? "end" : "start"}>
            <BubbleContent>{message.text}</BubbleContent>
            {message.id === "m3" && (
              <BubbleReactions side="bottom" align="end">
                <Badge variant="outline">Thanks · 2</Badge>
              </BubbleReactions>
            )}
          </Bubble>
        )}
        {message.attachment && (
          <Attachment state="done">
            <AttachmentMedia variant="icon">
              <FileTextIcon />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>{message.attachment.name}</AttachmentTitle>
              <AttachmentDescription>{message.attachment.meta}</AttachmentDescription>
            </AttachmentContent>
            <AttachmentActions>
              <AttachmentAction
                aria-label={`Download ${message.attachment.name}`}
                onClick={() => toast.add({ title: "Downloading", description: message.attachment?.name })}
              >
                <DownloadIcon />
              </AttachmentAction>
            </AttachmentActions>
          </Attachment>
        )}
        <MessageFooter className="font-mono">{message.time}</MessageFooter>
      </MessageContent>
    </Message>
  )
}
