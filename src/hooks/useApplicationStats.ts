"use client"

import { useQuery } from "@tanstack/react-query"
import { APPLICATION_STATS_QUERY_KEY, fetchApplicationStats } from "@/api/stats.api"

export function useApplicationStats() {
  // Always read again: the applications change on other pages.
  return useQuery({ queryKey: [APPLICATION_STATS_QUERY_KEY], queryFn: fetchApplicationStats, staleTime: 0 })
}
