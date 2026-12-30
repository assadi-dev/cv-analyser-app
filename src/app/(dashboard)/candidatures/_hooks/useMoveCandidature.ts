"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useToast } from "@/hooks/useToast"
import { focusVisible } from "@/lib/focus"
import { logError } from "@/lib/logger"
import type { BoardCard, CandidatureMovePayload } from "@/types"
import { MOVE_MUTATION_KEY, moveCandidature } from "../_api/candidatures.api"
import { allCards, currentPlace, isMove, placeCard, rankOf, withStatus } from "../_lib/board"
import { celebrate, prepareCelebration, stopCelebration } from "../_lib/celebration"
import { ofName } from "../_lib/of-name"
import { statusConfig } from "../_lib/statuses"
import { useBoardCache } from "./useBoardCache"

const UNDO_DURATION = 9000

interface Move {
  id: string
  to: CandidatureMovePayload
  /** From the board: an interview or an acceptance is celebrated. */
  festive?: boolean
  undo?: boolean
}

interface MoveContext {
  card: BoardCard
  from: CandidatureMovePayload
}

/**
 * Changes the status of a candidature or its place in a column. Shown at once,
 * put back if the server refuses it, and can be undone.
 */
export function useMoveCandidature() {
  const queryClient = useQueryClient()
  const board = useBoardCache()
  const toast = useToast()

  const { mutate } = useMutation<unknown, Error, Move, MoveContext | undefined>({
    mutationKey: [MOVE_MUTATION_KEY],
    // One after the other: the server must get them in the order they were made.
    scope: { id: MOVE_MUTATION_KEY },
    mutationFn: ({ id, to }) => moveCandidature(id, to),

    onMutate: async ({ id, to }) => {
      await board.pause()
      const columns = board.read()
      const card = columns && allCards(columns).find((other) => other.id === id)
      const from = columns && currentPlace(columns, id)
      if (!card || !from) return undefined
      board.write((current) => placeCard(current, withStatus(card, to.status), to))
      return { card, from }
    },

    onSuccess: (_answer, { id, to, festive, undo }, context) => {
      if (!context) return
      const { card, from } = context
      const isNewStatus = from.status !== to.status

      if (undo) {
        toast.success(`${card.company_name} est de retour dans « ${statusConfig(to.status).label} »`, undefined, { id: toastId(id) })
        // "Annuler" has just gone away with the focus.
        focusVisible(`[data-open-card="${id}"]`)
        return
      }
      if (festive && isNewStatus) void celebrate(to.status)

      const place = board.read() && rankOf(board.read()!, id)
      toast.success(
        `${card.company_name} : ${isNewStatus || !place ? statusConfig(to.status).reached : `position ${place.rank} sur ${place.total}`}`,
        undefined,
        {
          id: toastId(id),
          duration: UNDO_DURATION,
          action: {
            label: "Annuler",
            onClick: () => {
              stopCelebration()
              mutate({ id, to: from, undo: true })
            },
          },
        },
      )
    },

    onError: (error, move, context) => {
      logError(error, "useMoveCandidature")
      if (!context) return
      const { card, from } = context
      // Only this card goes back: the others may have moved since.
      board.write((current) => placeCard(current, card, from))
      toast.error(
        from.status === move.to.status
          ? `La place ${ofName(card.company_name)} n'a pas été enregistrée.`
          : `Le statut ${ofName(card.company_name)} n'a pas été enregistré.`,
        undefined,
        { id: toastId(move.id), duration: Infinity, action: { label: "Réessayer", onClick: () => mutate(move) } },
      )
    },

    onSettled: () => {
      // Another move is still on its way: reading now would show it undone.
      if (queryClient.isMutating({ mutationKey: [MOVE_MUTATION_KEY] }) > 1) return
      void board.refresh()
    },
  })

  return function move(id: string, to: CandidatureMovePayload, { festive = false } = {}) {
    const columns = board.read()
    if (!columns || !isMove(columns, id, to)) return
    if (festive) prepareCelebration(to.status)
    mutate({ id, to, festive })
  }
}

const toastId = (id: string) => `move-${id}`

export type MoveCandidature = ReturnType<typeof useMoveCandidature>
