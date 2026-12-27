"use client"

import { useQuery } from "@tanstack/react-query"
import { CANDIDATURE_QUERY_KEY, fetchCandidature } from "../_api/candidatures.api"

/** One candidature in full: the text of its offer and its contacts included. */
export function useCandidature(candidatureId: string) {
  return useQuery({
    queryKey: [CANDIDATURE_QUERY_KEY, candidatureId],
    queryFn: () => fetchCandidature(candidatureId),
    staleTime: 0,
  })
}
