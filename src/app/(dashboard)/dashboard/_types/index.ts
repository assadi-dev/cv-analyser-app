import type { Goal } from "@/api/goal.api"
import type { ScoreStats } from "@/api/stats.api"

/** The part of a query a card needs to show its data, or that it did not load. */
export interface CardQuery<T> {
  data: T | undefined
  isError: boolean
  isFetching: boolean
  refetch: () => unknown
}

export type GoalQuery = CardQuery<Goal | null>
export type ScoresQuery = CardQuery<ScoreStats>
