"use client"

import { useMutation } from "@tanstack/react-query"
import { createJobBoard, updateJobBoard, type JobBoard, type JobBoardInput } from "@/api/job-boards.api"
import { useToast } from "@/hooks/useToast"
import { ApiRequestError } from "@/lib/api"
import { logError } from "@/lib/logger"
import { useRefreshJobBoards } from "./useJobBoardsCache"

export const isNameTaken = (error: unknown) => error instanceof ApiRequestError && error.status === 409

/** Adds a job board, or changes the one given. A name already taken is left to the form. */
export function useSaveJobBoard(board: JobBoard | null) {
  const refresh = useRefreshJobBoards()
  const toast = useToast()

  return useMutation({
    mutationFn: (input: JobBoardInput) => (board ? updateJobBoard(board.id, input) : createJobBoard(input)),
    onSuccess: async () => {
      await refresh()
      toast.success(board ? "Job board modifié" : "Job board ajouté")
    },
    onError: (error) => {
      if (isNameTaken(error)) return
      logError(error, "useSaveJobBoard")
      toast.error("Le job board n'a pas été enregistré", "Réessayez dans un instant.")
    },
  })
}
