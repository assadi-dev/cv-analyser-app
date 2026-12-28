"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ME_QUERY_KEY } from "@/api/me.api"
import { SETUP_QUERY_KEY, type SetupStatus } from "@/api/stats.api"
import { useToast } from "@/hooks/useToast"
import { logError } from "@/lib/logger"
import type { User } from "@/types"
import { saveTitle } from "../_api/setup.api"

export function useSaveTitle() {
  const queryClient = useQueryClient()
  const toast = useToast()

  return useMutation({
    mutationFn: saveTitle,
    onSuccess: ({ professional_title }) => {
      queryClient.setQueryData<User>([ME_QUERY_KEY], (old) => old && { ...old, professional_title })
      queryClient.setQueryData<SetupStatus>([SETUP_QUERY_KEY], (old) => old && { ...old, has_title: true })
    },
    onError: (error) => {
      logError(error, "useSaveTitle")
      toast.error("Votre métier n'a pas été enregistré", "Réessayez dans un instant.")
    },
  })
}
