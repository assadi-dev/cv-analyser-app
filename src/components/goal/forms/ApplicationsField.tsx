"use client"

import { Minus, Plus } from "lucide-react"
import { useFormContext, useWatch } from "react-hook-form"
import { Button } from "@/components/ui/Button"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, type SelectOption } from "@/components/ui/select"
import { MAX_APPLICATIONS, readApplications, type GoalFormValues, type GoalPeriod } from "@/lib/goal/goal.schema"
import type { GoalContext } from "../types"

const PERIODS: SelectOption<GoalPeriod>[] = [
  { value: "week", label: "par semaine" },
  { value: "month", label: "par mois" },
]

function describePace(sentThisPeriod: number, period: GoalPeriod, hasSent: boolean): string {
  if (!hasSent) return "Partez sur un rythme que vous tiendrez."
  const when = period === "month" ? "ce mois-ci" : "cette semaine"
  return sentThisPeriod > 0 ? `Vous en avez envoyé ${sentThisPeriod} ${when}.` : `Vous n'en avez pas envoyé ${when}.`
}

/** How many, and how often. */
export function ApplicationsField({ context }: { context: GoalContext }) {
  const { control, setValue, trigger } = useFormContext<GoalFormValues>()
  const [text, period] = useWatch({ control, name: ["applications", "period"] })
  const count = readApplications(text, period)
  const max = MAX_APPLICATIONS[period]

  function step(by: number) {
    const next = count === null ? 1 : Math.min(max, Math.max(1, count + by))
    setValue("applications", String(next), { shouldValidate: true })
  }

  function changePeriod(next: GoalPeriod) {
    setValue("period", next)
    // The same number may be too many for the other period.
    void trigger("applications")
  }

  return (
    <FormField
      control={control}
      name="applications"
      render={({ field, fieldState }) => (
        <FormItem>
          <FormLabel>Candidatures à envoyer</FormLabel>
          <div className="flex gap-2 max-sm:flex-wrap">
            <Button type="button" variant="outline" size="icon" aria-label="Une de moins" disabled={count !== null && count <= 1} onClick={() => step(-1)}>
              <Minus />
            </Button>
            <FormControl>
              <Input
                inputMode="numeric"
                autoComplete="off"
                onFocus={(event) => event.target.select()}
                className="w-0 flex-1 text-center font-heading text-xl font-bold tabular-nums doigt:text-xl"
                {...field}
              />
            </FormControl>
            <Button type="button" variant="outline" size="icon" aria-label="Une de plus" disabled={count !== null && count >= max} onClick={() => step(1)}>
              <Plus />
            </Button>
            <Select items={PERIODS} value={period} onValueChange={(next) => next && changePeriod(next)}>
              <SelectTrigger aria-label="Période" className="w-40 max-sm:w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PERIODS.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {!fieldState.error && (
            <FormDescription>{describePace(context.sentThisPeriod[period], period, context.sent > 0)}</FormDescription>
          )}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
