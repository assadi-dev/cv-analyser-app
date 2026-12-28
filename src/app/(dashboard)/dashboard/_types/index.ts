import type { Goal } from "@/api/goal.api"
import type { ScoreStats } from "@/api/stats.api"
import type { User } from "@/types"

/** The part of a query a card needs to show its data, or that it did not load. */
export interface CardQuery<T> {
  data: T | undefined
  isError: boolean
  isFetching: boolean
  refetch: () => unknown
}

export type GoalQuery = CardQuery<Goal | null>
export type ScoresQuery = CardQuery<ScoreStats>

/** The settings of the user, read only while something is left to set. */
export interface ProfilQuery {
  profil: User | undefined
  isError: boolean
  refetch: () => unknown
}
