"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { GOAL_QUERY_KEY, deleteGoal } from "@/api/goal.api"
import { useToast } from "@/hooks/useToast"
import { logError } from "@/lib/logger"

export function useDeleteGoal() {
  const queryClient = useQueryClient()
  const toast = useToast()

  return useMutation({
    mutationFn: deleteGoal,
    onSuccess: () => {
      queryClient.setQueryData([GOAL_QUERY_KEY], null)
      toast.success("Objectif supprimé")
    },
    onError: (error) => {
      logError(error, "useDeleteGoal")
      toast.error("L'objectif n'a pas été supprimé", "Réessayez dans un instant.")
    },
  })
}
