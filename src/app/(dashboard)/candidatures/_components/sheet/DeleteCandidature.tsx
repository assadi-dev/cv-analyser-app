"use client"

import { useEffect, useRef } from "react"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import type { BoardCard } from "@/types"

interface DeleteCandidatureProps {
  card: BoardCard
  isPending: boolean
  onCancel: () => void
  onConfirm: () => void
}

/** The question asked in the sheet before a candidature is deleted. */
export function DeleteCandidature({ card, isPending, onCancel, onConfirm }: DeleteCandidatureProps) {
  const keepRef = useRef<HTMLButtonElement>(null)
  useEffect(() => keepRef.current?.focus(), [])

  return (
    <div role="alertdialog" aria-labelledby="delete-title" aria-describedby="delete-text" className="flex flex-col gap-3">
      <div>
        <p id="delete-title" className="font-bold wrap-anywhere">Supprimer {card.company_name} ?</p>
        <p id="delete-text" className="text-muted-foreground">Vous ne pourrez pas la récupérer.</p>
      </div>
      <div className="flex gap-3">
        <Button ref={keepRef} variant="outline" className="flex-1" onClick={onCancel} disabled={isPending}>Garder</Button>
        <Button variant="danger" className="flex-1" onClick={onConfirm} loading={isPending}>
          {!isPending && <Trash2 aria-hidden="true" />}
          Supprimer
        </Button>
      </div>
    </div>
  )
}
