"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { GOAL_QUERY_KEY, saveGoal } from "@/api/goal.api"
import { useToast } from "@/hooks/useToast"
import { logError } from "@/lib/logger"

export function useSaveGoal() {
  const queryClient = useQueryClient()
  const toast = useToast()

  return useMutation({
    mutationFn: saveGoal,
    onSuccess: (goal) => {
      queryClient.setQueryData([GOAL_QUERY_KEY], goal)
      toast.success("Objectif enregistré")
    },
    onError: (error) => {
      logError(error, "useSaveGoal")
      toast.error("L'objectif n'a pas été enregistré", "Réessayez dans un instant.")
    },
  })
}
