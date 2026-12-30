"use client"

import { Trash2 } from "lucide-react"
import type { JobBoard } from "@/api/job-boards.api"
import { Button } from "@/components/ui/Button"
import { Modal, ModalDescription } from "@/components/ui/Modal"
import { findVisible } from "@/lib/focus"
import { useDeleteJobBoards } from "../../_hooks/useDeleteJobBoards"

export function DeleteJobBoardsModal({ boards, onClose }: { boards: JobBoard[]; onClose: () => void }) {
  const { mutate, isPending, isSuccess } = useDeleteJobBoards()
  const isOne = boards.length === 1

  return (
    <Modal
      open
      onClose={onClose}
      title={isOne ? `Supprimer ${boards[0]?.name} ?` : `Supprimer ${boards.length} job boards ?`}
      size="md"
      alert
      locked={isPending}
      icon={<Trash2 className="size-5 text-danger-text" />}
      // What opened the question went with the rows.
      finalFocus={() => (isSuccess ? findVisible("[data-add-job-board]") : true)}
      footer={
        <>
          <Button variant="outline" className="ml-auto" onClick={onClose} disabled={isPending}>Annuler</Button>
          <Button variant="danger" loading={isPending} onClick={() => mutate(boards, { onSettled: onClose })}>
            {!isPending && <Trash2 aria-hidden="true" />}
            Supprimer
          </Button>
        </>
      }
    >
      <div className="px-6 py-5">
        <ModalDescription className="text-base text-pretty">
          Vos candidatures sont gardées. {isOne ? "Leur job board passe" : "Celles qui les utilisaient passent"} à « Non renseigné ».
        </ModalDescription>
      </div>
    </Modal>
  )
}
