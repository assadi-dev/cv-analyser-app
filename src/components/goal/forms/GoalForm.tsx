"use client"

import { useId, type FormEventHandler } from "react"
import { useWatch, type UseFormReturn } from "react-hook-form"
import { Form } from "@/components/ui/form"
import { ModalDescription } from "@/components/ui/Modal"
import { Pill, Pills } from "@/components/ui/pills"
import { Slider } from "@/components/ui/slider"
import type { Goal } from "@/api/goal.api"
import { estimateGoal } from "@/lib/goal/goal-estimate"
import { SCORE_RANGE, type GoalDuration, type GoalFormValues } from "@/lib/goal/goal.schema"
import { ApplicationsField } from "./ApplicationsField"
import type { GoalContext } from "../types"

const DURATIONS: { value: GoalDuration; label: string }[] = [
  { value: "1", label: "1 mois" },
  { value: "2", label: "2 mois" },
  { value: "3", label: "3 mois" },
  { value: "none", label: "Sans date" },
]

interface GoalFormProps {
  id: string
  form: UseFormReturn<GoalFormValues>
  onSubmit: FormEventHandler
  goal: Goal | null
  context: GoalContext
}

export function GoalForm({ id, form, onSubmit, goal, context }: GoalFormProps) {
  const fieldId = useId()
  const values = useWatch({ control: form.control }) as GoalFormValues
  const estimate = estimateGoal(values, { goal, sent: context.sent, interviews: context.interviews })

  return (
    <Form {...form}>
      <form id={id} onSubmit={onSubmit} noValidate className="flex flex-col gap-5 px-6 py-5 max-sm:px-5">
        <ModalDescription className="text-sm">Un rythme, un score et une échéance.</ModalDescription>
        <ApplicationsField context={context} />

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span id={`${fieldId}-score`} className="text-sm leading-none font-medium">Score à atteindre</span>
            <b className="tabular-nums">{values.score}</b>
          </div>
          <Slider
            aria-labelledby={`${fieldId}-score`}
            aria-describedby={`${fieldId}-score-aide`}
            {...SCORE_RANGE}
            value={values.score}
            onValueChange={(score) => form.setValue("score", score)}
          />
          <p id={`${fieldId}-score-aide`} className="text-sm text-muted-foreground">
            {context.lastScore === null
              ? "Au-dessus de 80, le profil est jugé excellent."
              : `Votre dernière analyse est à ${context.lastScore}.`}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <span id={`${fieldId}-echeance`} className="text-sm leading-none font-medium">Échéance</span>
          <Pills<GoalDuration>
            aria-labelledby={`${fieldId}-echeance`}
            value={values.duration}
            onValueChange={(duration) => form.setValue("duration", duration)}
          >
            {DURATIONS.map(({ value, label }) => <Pill key={value} value={value}>{label}</Pill>)}
          </Pills>
        </div>

        <div aria-live="polite" className="flex flex-col gap-1 rounded-xl bg-muted/50 px-4 py-3 text-sm">
          <p>
            <b className="mr-1 font-heading text-2xl leading-none font-bold tabular-nums">{estimate.total ?? "?"}</b>{" "}
            {estimate.label}
          </p>
          {estimate.note && <p className="text-muted-foreground">{estimate.note}</p>}
        </div>
      </form>
    </Form>
  )
}
