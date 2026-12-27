"use client"

import { useQuery } from "@tanstack/react-query"
import { SETUP_QUERY_KEY, fetchSetup } from "@/api/stats.api"

export function useSetup() {
  // Always read again: the settings and the CVs change on other pages.
  return useQuery({ queryKey: [SETUP_QUERY_KEY], queryFn: fetchSetup, staleTime: 0 })
}
