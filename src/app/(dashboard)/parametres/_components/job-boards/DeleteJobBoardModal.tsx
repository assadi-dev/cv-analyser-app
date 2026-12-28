"use client"

import { Trash2 } from "lucide-react"
import type { JobBoard } from "@/api/job-boards.api"
import { Button } from "@/components/ui/Button"
import { Modal, ModalDescription } from "@/components/ui/Modal"
import { findVisible } from "@/lib/focus"
import { useDeleteJobBoard } from "../../_hooks/useDeleteJobBoard"

export function DeleteJobBoardModal({ board, onClose }: { board: JobBoard; onClose: () => void }) {
  const { mutate, isPending, isSuccess } = useDeleteJobBoard()

  return (
    <Modal
      open
      onClose={onClose}
      title={`Supprimer ${board.name} ?`}
      size="md"
      alert
      locked={isPending}
      icon={<Trash2 className="size-5 text-danger-text" />}
      // The button that opened it went with the row.
      finalFocus={() => (isSuccess ? findVisible("[data-add-job-board]") : true)}
      footer={
        <>
          <Button variant="outline" className="ml-auto" onClick={onClose} disabled={isPending}>Annuler</Button>
          <Button variant="danger" loading={isPending} onClick={() => mutate(board.id, { onSuccess: onClose })}>
            {!isPending && <Trash2 aria-hidden="true" />}
            Supprimer
          </Button>
        </>
      }
    >
      <div className="px-6 py-5">
        <ModalDescription className="text-base text-pretty">
          Vos candidatures sont gardées. Leur job board passe à « Non renseigné ».
        </ModalDescription>
      </div>
    </Modal>
  )
}
