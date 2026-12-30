"use client"

import { useMutation } from "@tanstack/react-query"
import { useToast } from "@/hooks/useToast"
import { logError } from "@/lib/logger"
import { counted, plural } from "@/lib/plural"
import type { BoardCard } from "@/types"
import { deleteCandidature } from "../_api/candidatures.api"
import type { BoardColumns } from "../_lib/board"
import { useBoardCache } from "./useBoardCache"

/** One or several at once: those the server refuses stay, and are said. */
export function useDeleteCandidatures() {
  const board = useBoardCache()
  const toast = useToast()

  return useMutation({
    mutationFn: async (cards: BoardCard[]) => {
      const answers = await Promise.allSettled(cards.map((card) => deleteCandidature(card.id)))
      answers.forEach((answer) => answer.status === "rejected" && logError(answer.reason, "useDeleteCandidatures"))
      return cards.filter((_card, index) => answers[index]?.status === "fulfilled")
    },
    onSuccess: async (deleted, cards) => {
      const ids = deleted.map((card) => card.id)
      await board.pause()
      board.write(
        (columns) =>
          Object.fromEntries(
            Object.entries(columns).map(([status, list]) => [status, list.filter((other) => !ids.includes(other.id))]),
          ) as BoardColumns,
      )
      void board.refresh(...ids)

      if (deleted.length > 0) {
        const done = deleted.length === 1 ? `${deleted[0]?.company_name} est supprimée` : `${deleted.length} candidatures sont supprimées`
        toast.success(done)
      }
      const left = cards.length - deleted.length
      if (left > 0) {
        toast.error(`${counted(left, "candidature")} ${plural(left, "n'a pas été supprimée", "n'ont pas été supprimées")}`, "Réessayez dans un instant.")
      }
    },
  })
}
