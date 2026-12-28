"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { SETUP_QUERY_KEY, type SetupStatus } from "@/api/stats.api"
import { logError } from "@/lib/logger"
import { markWelcomeSeen } from "../_api/setup.api"

/** Best effort: if it fails, the window opens once more at the next visit. */
export function useMarkWelcomeSeen() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: markWelcomeSeen,
    onMutate: async () => {
      // An answer on its way would still say "not seen".
      await queryClient.cancelQueries({ queryKey: [SETUP_QUERY_KEY] })
      queryClient.setQueryData<SetupStatus>([SETUP_QUERY_KEY], (old) => old && { ...old, welcome_seen: true })
    },
    onError: (error) => logError(error, "useMarkWelcomeSeen"),
    onSettled: () => queryClient.invalidateQueries({ queryKey: [SETUP_QUERY_KEY] }),
  })
}
