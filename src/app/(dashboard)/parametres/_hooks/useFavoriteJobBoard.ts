"use client"

import { useMutation } from "@tanstack/react-query"
import { updateJobBoard, type JobBoard } from "@/api/job-boards.api"
import { useToast } from "@/hooks/useToast"
import { logError } from "@/lib/logger"
import { useRefreshJobBoards } from "./useJobBoardsCache"

export function useFavoriteJobBoard() {
  const refresh = useRefreshJobBoards()
  const toast = useToast()

  return useMutation({
    mutationFn: ({ id, is_favorite }: Pick<JobBoard, "id" | "is_favorite">) => updateJobBoard(id, { is_favorite }),
    onSuccess: refresh,
    onError: (error) => {
      logError(error, "useFavoriteJobBoard")
      toast.error("Le favori n'a pas été enregistré", "Réessayez dans un instant.")
    },
  })
}
