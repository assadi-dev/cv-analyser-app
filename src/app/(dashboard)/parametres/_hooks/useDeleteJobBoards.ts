"use client"

import { useMutation } from "@tanstack/react-query"
import { deleteJobBoard, type JobBoard } from "@/api/job-boards.api"
import { useToast } from "@/hooks/useToast"
import { logError } from "@/lib/logger"
import { counted, plural } from "@/lib/plural"
import { useRefreshJobBoards } from "./useJobBoardsCache"

/** One or several at once: those the server refuses stay, and are said. */
export function useDeleteJobBoards() {
  const refresh = useRefreshJobBoards()
  const toast = useToast()

  return useMutation({
    mutationFn: async (boards: JobBoard[]) => {
      const answers = await Promise.allSettled(boards.map((board) => deleteJobBoard(board.id)))
      answers.forEach((answer) => answer.status === "rejected" && logError(answer.reason, "useDeleteJobBoards"))
      return answers.filter((answer) => answer.status === "fulfilled").length
    },
    onSuccess: async (deleted, boards) => {
      await refresh()
      if (deleted > 0) toast.success(deleted === 1 ? "Job board supprimé" : `${deleted} job boards supprimés`)
      const left = boards.length - deleted
      if (left > 0) {
        toast.error(`${counted(left, "job board")} ${plural(left, "n'a pas été supprimé", "n'ont pas été supprimés")}`, "Réessayez dans un instant.")
      }
    },
  })
}
