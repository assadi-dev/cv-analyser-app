"use client"

import { useMutation } from "@tanstack/react-query"
import { useToast } from "@/hooks/useToast"
import { logError } from "@/lib/logger"
import type { BoardCard } from "@/types"
import { deleteCandidature } from "../_api/candidatures.api"
import type { BoardColumns } from "../_lib/board"
import { useBoardCache } from "./useBoardCache"

export function useDeleteCandidature() {
  const board = useBoardCache()
  const toast = useToast()

  return useMutation({
    mutationFn: (card: BoardCard) => deleteCandidature(card.id),
    onSuccess: async (_answer, card) => {
      await board.pause()
      board.write(
        (columns) =>
          Object.fromEntries(
            Object.entries(columns).map(([status, cards]) => [status, cards.filter((other) => other.id !== card.id)]),
          ) as BoardColumns,
      )
      void board.refresh(card.id)
      toast.success(`${card.company_name} est supprimée`)
    },
    onError: (error, card) => {
      logError(error, "useDeleteCandidature")
      toast.error(`${card.company_name} n'a pas été supprimée`, "Réessayez dans un instant.")
    },
  })
}
