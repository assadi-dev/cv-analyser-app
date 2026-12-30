import { z } from "zod"

export const GOAL_PERIODS = ["week", "month"] as const
export type GoalPeriod = (typeof GOAL_PERIODS)[number]

export const MAX_APPLICATIONS: Record<GoalPeriod, number> = { week: 50, month: 200 }
export const SCORE_RANGE = { min: 50, max: 100, step: 5 }

/** What the API stores. */
export const goalInputSchema = z.object({
  applications_target: z.number().int().min(1).max(MAX_APPLICATIONS.month),
  period: z.enum(GOAL_PERIODS),
  score_target: z.number().int().min(SCORE_RANGE.min).max(SCORE_RANGE.max),
  duration_months: z.union([z.literal(1), z.literal(2), z.literal(3)]).nullable(),
})

export type GoalInput = z.infer<typeof goalInputSchema>

/** The number typed, or null when it is not a possible one. */
export function readApplications(text: string, period: GoalPeriod): number | null {
  if (!/^\d+$/.test(text.trim())) return null
  const value = Number(text)
  return value >= 1 && value <= MAX_APPLICATIONS[period] ? value : null
}

/** What the form edits: the number stays a text while it is being typed. */
export const goalFormSchema = z
  .object({
    applications: z.string(),
    period: z.enum(GOAL_PERIODS),
    score: z.number(),
    duration: z.enum(["1", "2", "3", "none"]),
  })
  .superRefine(({ applications, period }, context) => {
    if (readApplications(applications, period) !== null) return
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["applications"],
      message: `Entrez un nombre entier entre 1 et ${MAX_APPLICATIONS[period]}.`,
    })
  })

export type GoalFormValues = z.infer<typeof goalFormSchema>
export type GoalDuration = GoalFormValues["duration"]

const DEFAULTS: GoalFormValues = { applications: "4", period: "week", score: 80, duration: "2" }

export function toFormValues(goal: GoalInput | null): GoalFormValues {
  if (!goal) return DEFAULTS
  return {
    applications: String(goal.applications_target),
    period: goal.period,
    score: goal.score_target,
    duration: goal.duration_months ? (String(goal.duration_months) as GoalDuration) : "none",
  }
}

export function toGoalInput({ applications, period, score, duration }: GoalFormValues): GoalInput {
  return goalInputSchema.parse({
    applications_target: Number(applications),
    period,
    score_target: score,
    duration_months: duration === "none" ? null : Number(duration),
  })
}
