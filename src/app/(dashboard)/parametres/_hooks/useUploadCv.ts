"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { logError } from "@/lib/logger"
import type { CVSummary } from "@/types"
import { CVS_QUERY_KEY, uploadCv } from "../_api/cvs.api"

/** Imports a CV and adds it to the list of the user's CVs. The caller says how it went. */
export function useUploadCv() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: uploadCv,
    onSuccess: (cv) => {
      // Put it in the list right away: a form that selects the new CV must find
      // it there, and the refetch below can take a moment.
      queryClient.setQueryData<CVSummary[]>([CVS_QUERY_KEY], (existing = []) =>
        existing.some((item) => item.id === cv.id) ? existing : [...existing, cv]
      )
      void queryClient.invalidateQueries({ queryKey: [CVS_QUERY_KEY] })
    },
    onError: (error) => logError(error, "useUploadCv"),
  })
}
