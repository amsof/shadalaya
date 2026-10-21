"use client"

import * as React from "react"
import { MessagesSquareIcon } from "lucide-react"

import { ChatThread } from "@/components/messages/chat-thread"
import { ConversationList } from "@/components/messages/conversation-list"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import { conversations, initialMessages } from "@/lib/data"

export function MessagesView() {
  const [activeId, setActiveId] = React.useState(conversations[0].id)
  const active = conversations.find((conversation) => conversation.id === activeId)

  return (
    <div className="h-[calc(100svh-15rem)] min-h-[32rem] overflow-hidden rounded-xl border bg-card">
      <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel defaultSize="34%" minSize="22%" maxSize="50%">
          <ConversationList conversations={conversations} activeId={activeId} onSelect={setActiveId} />
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize="66%" minSize="40%">
          {active?.id === "c1" ? (
            <ChatThread key={active.id} conversation={active} initial={initialMessages} />
          ) : active ? (
            <ChatThread
              key={active.id}
              conversation={active}
              initial={[
                { id: `${active.id}-d`, author: "system", text: "Today", time: "" },
                { id: `${active.id}-1`, author: "them", name: active.name, text: active.preview, time: active.time },
              ]}
            />
          ) : (
            <Empty className="h-full">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <MessagesSquareIcon />
                </EmptyMedia>
                <EmptyTitle>No conversation selected</EmptyTitle>
                <EmptyDescription>Pick a thread from the inbox.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
