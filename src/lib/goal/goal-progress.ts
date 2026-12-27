import type { Goal } from "@/api/goal.api"
import type { ApplicationStats } from "@/api/stats.api"
import { formatDay, parseDay, daysBetween } from "@/lib/dates"
import { counted } from "@/lib/plural"
import type { GoalPeriod } from "./goal.schema"

/** Up to here the goal is shown as checks to fill; beyond, as a bar. */
export const MAX_CHECKS = 8

/** Applications sent in the current week or month. */
export function sentThisPeriod(stats: Pick<ApplicationStats, "weekly" | "monthly">, period: GoalPeriod): number {
  return (period === "month" ? stats.monthly : stats.weekly).at(-1)?.count ?? 0
}

export interface GoalProgress {
  title: string
  done: number
  target: number
  isReached: boolean
  /** From 0 to 1. */
  ratio: number
}

export function readGoalProgress(goal: Goal, stats: Pick<ApplicationStats, "weekly" | "monthly">): GoalProgress {
  const done = sentThisPeriod(stats, goal.period)
  const target = goal.applications_target
  const isReached = done >= target
  return {
    title: isReached ? "Objectif tenu" : goal.period === "month" ? "Ce mois-ci" : "Cette semaine",
    done,
    target,
    isReached,
    ratio: Math.min(done / target, 1),
  }
}

/** `lastScore` is null when unknown: nothing analysed yet, or scores that did not load. */
export function describeScoreTarget(target: number, lastScore: number | null): string {
  if (lastScore === null) return `Score visé : ${target}`
  if (lastScore >= target) return `Atteint avec votre dernière analyse, à ${lastScore}.`
  return `Dernière analyse à ${lastScore}, encore ${counted(target - lastScore, "point")}.`
}

export function describeDeadline(deadline: string | null, today = new Date()): string {
  if (!deadline) return "Sans échéance"
  const day = parseDay(deadline)
  return daysBetween(today, day) < 0 ? `Échéance passée le ${formatDay(day)}` : `Échéance : ${formatDay(day)}`
}

/** How warm the page is: see `WarmBackground`. Without a goal, somewhere in the middle. */
export const warmthOf = (progress: GoalProgress | null) =>
  progress?.isReached ? 1 : 0.7 + 0.2 * (progress?.ratio ?? 0)
