import type { Metadata } from "next"

import { ComponentIndex } from "@/components/component-index"
import { PageHeader } from "@/components/page-header"

export const metadata: Metadata = { title: "Component index · Tidewater" }

export default function ComponentsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Reference"
        title="Component index"
        description="Every shadcn/ui component installed in this project, and the screen where it does real work."
      />
      <ComponentIndex />
    </>
  )
}
