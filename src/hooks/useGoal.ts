"use client"

import { useQuery } from "@tanstack/react-query"
import { GOAL_QUERY_KEY, fetchGoal } from "@/api/goal.api"

export function useGoal() {
  return useQuery({ queryKey: [GOAL_QUERY_KEY], queryFn: fetchGoal })
}
