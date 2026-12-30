"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { APPLICATION_STATS_QUERY_KEY } from "@/api/stats.api"
import { useToast } from "@/hooks/useToast"
import { logError } from "@/lib/logger"
import { clearCandidatures } from "../_api/account.api"

export function useClearCandidatures() {
  const queryClient = useQueryClient()
  const toast = useToast()

  return useMutation({
    mutationFn: clearCandidatures,
    onSuccess: async () => {
      // The board, the sheets and the dashboard all showed them: read again on the next visit.
      queryClient.removeQueries({ type: "inactive" })
      toast.success("Vos candidatures sont effacées")
      await queryClient.invalidateQueries({ queryKey: [APPLICATION_STATS_QUERY_KEY] })
    },
    onError: (error) => {
      logError(error, "useClearCandidatures")
      toast.error("Vos candidatures n'ont pas été effacées", "Réessayez dans un instant.")
    },
  })
}
