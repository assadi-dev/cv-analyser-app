"use client"

import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Modal, ModalDescription } from "@/components/ui/Modal"
import { findVisible } from "@/lib/focus"
import type { BoardCard } from "@/types"
import { useDeleteCandidatures } from "../../_hooks/useDeleteCandidatures"

interface DeleteCandidaturesModalProps {
  cards: BoardCard[]
  onClose: () => void
}

/** The question asked before candidatures of the list are deleted. */
export function DeleteCandidaturesModal({ cards, onClose }: DeleteCandidaturesModalProps) {
  const { mutate: remove, isPending } = useDeleteCandidatures()
  const isOne = cards.length === 1

  return (
    <Modal
      open
      alert
      size="md"
      title={isOne ? `Supprimer ${cards[0]?.company_name} ?` : `Supprimer ${cards.length} candidatures ?`}
      // Being deleted: the answer decides.
      onClose={isPending ? () => undefined : onClose}
      // What opened the question may be gone with the candidature.
      finalFocus={() => findVisible(`[data-open-card="${cards[0]?.id}"]`) ?? findVisible("[data-add-candidature]")}
      footer={
        <>
          <Button variant="outline" className="ml-auto" onClick={onClose} disabled={isPending}>Garder</Button>
          <Button variant="danger" loading={isPending} onClick={() => remove(cards, { onSettled: onClose })}>
            {!isPending && <Trash2 aria-hidden="true" />}
            Supprimer
          </Button>
        </>
      }
    >
      <ModalDescription className="px-6 py-4">
        {isOne ? "Vous ne pourrez pas la récupérer." : "Vous ne pourrez pas les récupérer."}
      </ModalDescription>
    </Modal>
  )
}
