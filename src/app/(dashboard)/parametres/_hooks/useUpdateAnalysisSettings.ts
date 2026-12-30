"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ME_QUERY_KEY } from "@/api/me.api"
import { useToast } from "@/hooks/useToast"
import { logError } from "@/lib/logger"
import type { User } from "@/types"
import { updateAnalysisSettings, type AnalysisSettings } from "../_api/profil.api"

const SCOPE = "analysis-settings"

/** Saved as soon as it is chosen; put back if the server refuses it. */
export function useUpdateAnalysisSettings(current: AnalysisSettings) {
  const queryClient = useQueryClient()
  const toast = useToast()
  const write = (settings: Partial<AnalysisSettings>) =>
    queryClient.setQueryData<User>([ME_QUERY_KEY], (old) => old && { ...old, ...settings })

  return useMutation({
    // One after the other: the last choice must be the last one saved.
    scope: { id: SCOPE },
    mutationFn: updateAnalysisSettings,
    onMutate: (settings) => {
      const previous = Object.fromEntries(Object.keys(settings).map((key) => [key, current[key as keyof AnalysisSettings]]))
      write(settings)
      return { previous }
    },
    onSuccess: () => toast.success("Enregistré", undefined, { id: SCOPE }),
    onError: (error, _settings, context) => {
      logError(error, "useUpdateAnalysisSettings")
      if (context) write(context.previous)
      toast.error("Ce réglage n'a pas été enregistré", "Réessayez dans un instant.", { id: SCOPE })
    },
  })
}
