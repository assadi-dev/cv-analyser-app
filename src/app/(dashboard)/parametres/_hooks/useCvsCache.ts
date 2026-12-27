"use client"

import { useQueryClient } from "@tanstack/react-query"
import { CVS_QUERY_KEY } from "@/api/cvs.api"
import type { CVSummary } from "@/types"

/** The CVs already loaded: changed in place, then read again. */
export function useCvsCache() {
  const queryClient = useQueryClient()
  return function update(change: (cvs: CVSummary[]) => CVSummary[]) {
    queryClient.setQueryData<CVSummary[]>([CVS_QUERY_KEY], (cvs) => cvs && change(cvs))
    void queryClient.invalidateQueries({ queryKey: [CVS_QUERY_KEY] })
  }
}
