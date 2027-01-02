import { EditorsView } from "#components/editors/editors-view"
import { PageHeader } from "#components/page-header"

export function EditorsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Rich text"
        title="Editors"
        description="Type in any field to see what it saves. Mobile apps and servers read the same JSON."
      />
      <EditorsView />
    </>
  )
}
