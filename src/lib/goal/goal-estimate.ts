import type { Goal } from "@/api/goal.api"
import { addMonths, daysBetween, formatDay, parseDay } from "@/lib/dates"
import { plural } from "@/lib/plural"
import { readApplications, type GoalFormValues } from "./goal.schema"

/** Under this many applications sent, a rate of interviews means nothing. */
const MIN_SENT_FOR_RATE = 5

/** The same rule as the API: the deadline only starts again when its duration changes or once it has passed. */
export function previewDeadline(duration: GoalFormValues["duration"], goal: Goal | null, today: Date): Date | null {
  if (duration === "none") return null
  const months = Number(duration)
  if (goal?.deadline && goal.duration_months === months) {
    const current = parseDay(goal.deadline)
    if (daysBetween(today, current) >= 0) return current
  }
  return addMonths(today, months)
}

interface EstimateContext {
  goal: Goal | null
  sent: number
  interviews: number
  today?: Date
}

export interface GoalEstimate {
  /** Null while the number typed is not a possible one. */
  total: number | null
  label: string
  note: string
}

/** What the goal amounts to, shown under the form as it is filled in. */
export function estimateGoal(
  { applications, period, duration }: GoalFormValues,
  { goal, sent, interviews, today = new Date() }: EstimateContext,
): GoalEstimate {
  const perPeriod = readApplications(applications, period)
  if (perPeriod === null) return { total: null, label: "Indiquez un nombre de candidatures", note: "" }

  const deadline = previewDeadline(duration, goal, today)
  if (!deadline) {
    return {
      total: perPeriod,
      label: `${plural(perPeriod, "candidature")} par ${period === "month" ? "mois" : "semaine"}`,
      note: `Sans échéance, l'objectif se renouvelle ${period === "month" ? "le 1er de chaque mois" : "chaque lundi"}.`,
    }
  }

  const days = daysBetween(today, deadline)
  // A month is counted as such: 4 a month for 2 months is 8, not 8.2.
  const isWhole = period === "month" && days === daysBetween(today, addMonths(today, Number(duration)))
  const periods = isWhole ? Number(duration) : days / (period === "month" ? 30.44 : 7)
  const total = Math.max(1, Math.round(perPeriod * periods))
  const expected = sent > 0 ? Math.round((total * interviews) / sent) : 0

  return {
    total,
    label: `${plural(total, "candidature")} d'ici le ${formatDay(deadline)}`,
    note:
      sent < MIN_SENT_FOR_RATE
        ? ""
        : expected > 0
          ? `Avec votre taux actuel, cela ferait environ ${expected} ${plural(expected, "entretien")}.`
          : "À ce rythme, un entretien n'est pas garanti sur la période.",
  }
}
