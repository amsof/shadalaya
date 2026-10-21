import type { Metadata } from "next"

import { PageHeader } from "@/components/page-header"
import { NotificationsForm } from "@/components/settings/notifications-form"
import { OnboardingQuestionnaire } from "@/components/settings/onboarding-questionnaire"
import { ProfileForm } from "@/components/settings/profile-form"
import { SecurityPanel } from "@/components/settings/security-panel"
import { WebhooksPanel } from "@/components/settings/webhooks-panel"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export const metadata: Metadata = { title: "Settings · Tidewater" }

const sections = [
  { value: "profile", label: "Profile", content: <ProfileForm /> },
  { value: "notifications", label: "Notifications", content: <NotificationsForm /> },
  { value: "security", label: "Security", content: <SecurityPanel /> },
  { value: "webhooks", label: "Webhooks", content: <WebhooksPanel /> },
  { value: "onboarding", label: "Onboarding", content: <OnboardingQuestionnaire /> },
]

export default function SettingsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Account"
        title="Settings"
        description="Your profile, alerting, sign-in security and integrations with terminal systems."
      />
      <Tabs defaultValue="profile" className="max-w-3xl">
        <TabsList className="max-w-full overflow-x-auto">
          {sections.map((section) => (
            <TabsTrigger key={section.value} value={section.value}>
              {section.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {sections.map((section) => (
          <TabsContent key={section.value} value={section.value} className="pt-2">
            {section.content}
          </TabsContent>
        ))}
      </Tabs>
    </>
  )
}
