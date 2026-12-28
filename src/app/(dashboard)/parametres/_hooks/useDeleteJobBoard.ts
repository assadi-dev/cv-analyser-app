"use client"

import { useMutation } from "@tanstack/react-query"
import { deleteJobBoard } from "@/api/job-boards.api"
import { useToast } from "@/hooks/useToast"
import { logError } from "@/lib/logger"
import { useRefreshJobBoards } from "./useJobBoardsCache"

export function useDeleteJobBoard() {
  const refresh = useRefreshJobBoards()
  const toast = useToast()

  return useMutation({
    mutationFn: deleteJobBoard,
    onSuccess: async () => {
      await refresh()
      toast.success("Job board supprimé")
    },
    onError: (error) => {
      logError(error, "useDeleteJobBoard")
      toast.error("Le job board n'a pas été supprimé", "Réessayez dans un instant.")
    },
  })
}
