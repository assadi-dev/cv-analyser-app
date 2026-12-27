import type { GoalPeriod } from "@/lib/goal/goal.schema"

/** What the user has done so far, shown beside what they aim for. */
export interface GoalContext {
  sent: number
  interviews: number
  sentThisPeriod: Record<GoalPeriod, number>
  /** Global score of the last analysis, null when unknown. */
  lastScore: number | null
}
