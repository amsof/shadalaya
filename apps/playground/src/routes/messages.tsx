import { MessagesView } from "#components/messages/messages-view"
import { PageHeader } from "#components/page-header"

export function MessagesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Coordination"
        title="Messages"
        description="Talk to berth planners, agents and the customs desk. Drag the divider to resize the inbox."
      />
      <MessagesView />
    </>
  )
}
