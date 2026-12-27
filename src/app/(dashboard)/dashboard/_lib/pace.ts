import type { Goal } from "@/api/goal.api"
import type { ApplicationStats } from "@/api/stats.api"
import { formatDay, formatMonth, formatShortDay, parseDay } from "@/lib/dates"
import { counted, plural } from "@/lib/plural"

export interface PaceBar {
  start: string
  /** Under the bar. */
  label: string
  /** Read out: the label alone is not enough. */
  spoken: string
  count: number
  /** From 0 to 1. */
  height: number
}

export interface Pace {
  description: string
  bars: PaceBar[]
  /** Where the line of the goal goes, from 0 to 1. Null without a goal. */
  goalHeight: number | null
}

/** By month when the goal is, by week otherwise. */
export function buildPace(stats: Pick<ApplicationStats, "weekly" | "monthly">, goal: Goal | null): Pace {
  const byMonth = goal?.period === "month"
  const periods = byMonth ? stats.monthly : stats.weekly
  const target = goal?.applications_target ?? null
  // Room above the tallest bar for its figure, and a small count stays a small bar.
  const scale = Math.max(byMonth ? 11 : 5, (target ?? 0) + 1, ...periods.map(({ count }) => count + 1))

  return {
    description: describePace(periods.map(({ count }) => count), target, byMonth),
    bars: periods.map(({ start, count }) => {
      const day = parseDay(start)
      return {
        start,
        label: byMonth ? formatMonth(day) : formatShortDay(day),
        spoken: `${byMonth ? formatMonth(day) : `Semaine du ${formatDay(day)}`} : ${counted(count, "candidature")}`,
        count,
        height: count / scale,
      }
    }),
    goalHeight: target === null ? null : target / scale,
  }
}

function describePace(counts: number[], target: number | null, byMonth: boolean): string {
  const periods = (count: number) => (byMonth ? `${count} mois` : counted(count, "semaine"))
  if (target === null) {
    const total = counts.reduce((sum, count) => sum + count, 0)
    return `${counted(total, "candidature")} ${plural(total, "envoyée")} en ${periods(counts.length)}.`
  }
  const reached = counts.filter((count) => count >= target).length
  if (reached > 0) return `Objectif atteint ${periods(reached)} sur ${counts.length}.`
  const missing = target - (counts.at(-1) ?? 0)
  return `Pas encore atteint sur ces ${periods(counts.length)}. Il en manque ${missing} ${byMonth ? "ce mois-ci" : "cette semaine"}.`
}
