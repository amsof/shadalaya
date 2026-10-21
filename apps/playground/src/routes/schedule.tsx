import { PageHeader } from "#components/page-header"
import { ScheduleView } from "#components/schedule/schedule-view"

export function SchedulePage() {
  return (
    <>
      <PageHeader
        eyebrow="Planning"
        title="Berth schedule"
        description="Pick a day to see its windows. New requests open in a side drawer and land as tentative until the planner confirms."
      />
      <ScheduleView />
    </>
  )
}
