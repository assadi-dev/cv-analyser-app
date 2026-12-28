"use client"

import { useMutation } from "@tanstack/react-query"
import { setJobBoardFavorite, type JobBoard } from "@/api/job-boards.api"
import { useToast } from "@/hooks/useToast"
import { logError } from "@/lib/logger"
import { useRefreshJobBoards } from "./useJobBoardsCache"

/** Marks or unmarks one or several boards as favorites. */
export function useSetFavoriteJobBoards() {
  const refresh = useRefreshJobBoards()
  const toast = useToast()

  return useMutation({
    mutationFn: async ({ boards, is_favorite }: { boards: JobBoard[]; is_favorite: boolean }) => {
      await Promise.all(boards.map((board) => setJobBoardFavorite(board.id, is_favorite)))
    },
    onError: (error) => {
      logError(error, "useSetFavoriteJobBoards")
      toast.error("Les favoris n'ont pas été enregistrés", "Réessayez dans un instant.")
    },
    // Some may have been saved before one failed.
    onSettled: refresh,
  })
}
