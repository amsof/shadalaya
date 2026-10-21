"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { Conversation } from "@/lib/data"

export function ConversationList({
  conversations,
  activeId,
  onSelect,
}: {
  conversations: Conversation[]
  activeId: string
  onSelect: (id: string) => void
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 shrink-0 items-center border-b px-4">
        <h2 className="text-sm font-semibold">Inbox</h2>
        <Badge variant="secondary" className="ms-2">
          {conversations.reduce((sum, conversation) => sum + conversation.unread, 0)} unread
        </Badge>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <ItemGroup className="gap-1 p-2">
          {conversations.map((conversation) => (
            <Item
              key={conversation.id}
              size="sm"
              variant={conversation.id === activeId ? "muted" : "default"}
              aria-current={conversation.id === activeId ? "true" : undefined}
              render={<button type="button" onClick={() => onSelect(conversation.id)} />}
              className="w-full text-start"
            >
              <ItemMedia>
                <Avatar>
                  <AvatarFallback>{conversation.initials}</AvatarFallback>
                </Avatar>
              </ItemMedia>
              <ItemContent className="min-w-0">
                <ItemTitle className="w-full">
                  <span className="truncate">{conversation.name}</span>
                  <span className="ms-auto shrink-0 font-mono text-xs font-normal text-muted-foreground">
                    {conversation.time}
                  </span>
                </ItemTitle>
                <ItemDescription className="truncate">{conversation.preview}</ItemDescription>
              </ItemContent>
              {conversation.unread > 0 && (
                <ItemActions>
                  <Badge>{conversation.unread}</Badge>
                </ItemActions>
              )}
            </Item>
          ))}
        </ItemGroup>
      </ScrollArea>
    </div>
  )
}
