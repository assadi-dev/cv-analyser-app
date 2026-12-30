import { api } from "@/lib/api"
import { userTimezone } from "@/lib/dates"
import type { GoalInput } from "@/lib/goal/goal.schema"

export const GOAL_QUERY_KEY = "goal"

export interface Goal extends GoalInput {
  /** The last day, as "2027-02-27". Null without a deadline. */
  deadline: string | null
}

export const fetchGoal = () => api.get<Goal | null>("/api/goal")

export const saveGoal = (goal: GoalInput) =>
  api.put<Goal>(`/api/goal?timezone=${encodeURIComponent(userTimezone())}`, goal)

export const deleteGoal = () => api.delete<void>("/api/goal")
