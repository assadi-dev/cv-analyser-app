"use client"

import { useEffect } from "react"
import { useToast } from "@/hooks/useToast"
import { logError } from "@/lib/logger"
import type { BoardCard } from "@/types"
import { useCandidature } from "../../_hooks/useCandidature"
import { EditCandidatureModal } from "./EditCandidatureModal"

/** The list holds neither the offer nor the contacts: they are read before the form opens. */
export function EditFromListModal({ card, onClose }: { card: BoardCard; onClose: () => void }) {
  const { data, error, isFetchedAfterMount } = useCandidature(card.id)
  const toast = useToast()

  useEffect(() => {
    if (!error || !isFetchedAfterMount) return
    logError(error, "EditFromListModal")
    toast.error(`${card.company_name} ne se charge pas`, "Réessayez dans un instant.")
    onClose()
    // Once per failure: `toast` and `onClose` are new at every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error, isFetchedAfterMount])

  // Not a copy kept from earlier: the form measures what changed from what it opened with.
  if (!data || error || !isFetchedAfterMount) return null

  return (
    <EditCandidatureModal
      candidature={{ ...data, status: card.status, notes: card.notes }}
      initialStep="company"
      onClose={onClose}
    />
  )
}
