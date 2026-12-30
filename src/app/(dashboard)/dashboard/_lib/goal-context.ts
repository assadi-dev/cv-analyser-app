import type { ApplicationStats, ScoreStats } from "@/api/stats.api"
import type { GoalContext } from "@/components/goal/types"
import { sentThisPeriod } from "@/lib/goal/goal-progress"

export const lastScore = (scores: ScoreStats | undefined) => scores?.points.at(-1)?.score_global ?? null

export function toGoalContext(stats: ApplicationStats, scores: ScoreStats | undefined): GoalContext {
  return {
    sent: stats.sent,
    interviews: stats.interviews,
    sentThisPeriod: { week: sentThisPeriod(stats, "week"), month: sentThisPeriod(stats, "month") },
    lastScore: lastScore(scores),
  }
}
