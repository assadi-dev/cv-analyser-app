"use client"

import { useQuery } from "@tanstack/react-query"
import { SCORE_STATS_QUERY_KEY, fetchScoreStats } from "@/api/stats.api"

export function useScoreStats() {
  // Always read again: the analyses are made on another page.
  return useQuery({ queryKey: [SCORE_STATS_QUERY_KEY], queryFn: fetchScoreStats, staleTime: 0 })
}
