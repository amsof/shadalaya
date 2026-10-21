"use client"

import * as React from "react"
import { CircleCheckIcon } from "lucide-react"

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@/components/ui/questionnaire"
import { toast } from "@/components/ui/toast"

const items = [
  { name: "role", required: true, choices: [{ value: "planner" }, { value: "master" }, { value: "agent" }] },
  { name: "focus", choices: [{ value: "berths" }, { value: "customs" }, { value: "gates" }] },
  { name: "shift", required: true, choices: [{ value: "day" }, { value: "night" }, { value: "rotating" }] },
] as const

export function OnboardingQuestionnaire() {
  const [summary, setSummary] = React.useState<string | null>(null)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const focus = form.getAll("focus").join(", ") || "everything"
    const result = `${form.get("role")} · ${form.get("shift")} shift · focus on ${focus}`
    setSummary(result)
    toast.add({ title: "Workspace tailored", description: result, type: "success" })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tailor your console</CardTitle>
        <CardDescription>Three questions so the overview shows what matters to you.</CardDescription>
      </CardHeader>
      <CardContent>
        {summary ? (
          <Alert>
            <CircleCheckIcon />
            <AlertTitle>Preferences saved</AlertTitle>
            <AlertDescription className="capitalize">{summary}</AlertDescription>
            <AlertAction>
              <Button size="sm" variant="outline" onClick={() => setSummary(null)}>
                Start over
              </Button>
            </AlertAction>
          </Alert>
        ) : (
          <Questionnaire items={items} onSubmit={handleSubmit} shortcuts="numbers">
            <QuestionnaireProgress />

            <QuestionnaireItem name="role" required>
              <QuestionnaireTitle>What is your role at the port?</QuestionnaireTitle>
              <QuestionnaireDescription>We use this to choose your default page.</QuestionnaireDescription>
              <QuestionnaireChoices>
                <QuestionnaireChoice value="planner">
                  Berth planner
                  <QuestionnaireChoiceDescription>Sequence arrivals and quay cranes.</QuestionnaireChoiceDescription>
                </QuestionnaireChoice>
                <QuestionnaireChoice value="master">
                  Harbour master
                  <QuestionnaireChoiceDescription>Own safety, traffic and pilotage.</QuestionnaireChoiceDescription>
                </QuestionnaireChoice>
                <QuestionnaireChoice value="agent">
                  Shipping agent
                  <QuestionnaireChoiceDescription>Represent carriers and file paperwork.</QuestionnaireChoiceDescription>
                </QuestionnaireChoice>
              </QuestionnaireChoices>
              <QuestionnaireError>Pick a role to continue.</QuestionnaireError>
            </QuestionnaireItem>

            <QuestionnaireItem name="focus" multiple>
              <QuestionnaireTitle>Which areas should be pinned?</QuestionnaireTitle>
              <QuestionnaireDescription>Select all that apply, or skip.</QuestionnaireDescription>
              <QuestionnaireChoices>
                <QuestionnaireChoice value="berths">Berth occupancy</QuestionnaireChoice>
                <QuestionnaireChoice value="customs">Customs holds</QuestionnaireChoice>
                <QuestionnaireChoice value="gates">Gate congestion</QuestionnaireChoice>
              </QuestionnaireChoices>
            </QuestionnaireItem>

            <QuestionnaireItem name="shift" required>
              <QuestionnaireTitle>Which shift do you usually work?</QuestionnaireTitle>
              <QuestionnaireDescription>Digests are sent at the end of it.</QuestionnaireDescription>
              <QuestionnaireChoices>
                <QuestionnaireChoice value="day">Day (06:00 – 14:00)</QuestionnaireChoice>
                <QuestionnaireChoice value="night">Night (22:00 – 06:00)</QuestionnaireChoice>
                <QuestionnaireChoice value="rotating">Rotating</QuestionnaireChoice>
              </QuestionnaireChoices>
              <QuestionnaireError>Pick a shift to finish.</QuestionnaireError>
            </QuestionnaireItem>

            <QuestionnaireActions>
              <QuestionnairePrevious />
              <QuestionnaireSkip />
              <QuestionnaireNext />
              <QuestionnaireSubmit>Save answers</QuestionnaireSubmit>
            </QuestionnaireActions>
          </Questionnaire>
        )}
      </CardContent>
    </Card>
  )
}
