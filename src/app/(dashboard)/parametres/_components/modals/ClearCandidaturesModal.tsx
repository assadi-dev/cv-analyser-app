"use client"

import type { ComponentProps } from "react"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Modal, ModalDescription } from "@/components/ui/Modal"

interface ClearCandidaturesModalProps extends Pick<ComponentProps<typeof Modal>, "finalFocus"> {
  isOpen: boolean
  total: number | undefined
  isPending: boolean
  onClose: () => void
  onConfirm: () => void
}

export function ClearCandidaturesModal({ isOpen, total, isPending, onClose, onConfirm, finalFocus }: ClearCandidaturesModalProps) {
  const isOne = total === 1
  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title={isOne ? "Effacer votre candidature ?" : total ? `Effacer vos ${total} candidatures ?` : "Effacer vos candidatures ?"}
      size="md"
      alert
      locked={isPending}
      icon={<Trash2 className="size-5 text-danger-text" />}
      finalFocus={finalFocus}
      footer={
        <>
          <Button variant="outline" className="ml-auto" onClick={onClose} disabled={isPending}>Annuler</Button>
          <Button variant="danger" onClick={onConfirm} loading={isPending}>
            {!isPending && <Trash2 aria-hidden="true" />}
            Effacer
          </Button>
        </>
      }
    >
      <div className="px-6 py-5">
        <ModalDescription className="text-base text-pretty">
          {isOne
            ? "Ses contacts et ses notes disparaissent aussi. Vous ne pourrez pas la récupérer."
            : "Leurs contacts et leurs notes disparaissent aussi. Vous ne pourrez pas les récupérer."}
        </ModalDescription>
      </div>
    </Modal>
  )
}
