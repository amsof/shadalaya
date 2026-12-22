import { ComponentIndex } from "#components/component-index"
import { ControlSizes } from "#components/control-sizes"
import { PageHeader } from "#components/page-header"

export function ComponentsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Reference"
        title="Component index"
        description="Every shadcn/ui component installed in this project, and the screen where it does real work."
      />
      <ControlSizes />
      <ComponentIndex />
    </>
  )
}
