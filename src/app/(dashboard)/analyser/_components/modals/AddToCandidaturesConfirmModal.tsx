"use client"

import { BriefcaseBusiness } from "lucide-react"
import { Modal, ModalDescription } from "@/components/ui/Modal"
import { Button } from "@/components/ui/Button"

interface AddToCandidaturesConfirmModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
}

/** Asks before turning the current analysis into a candidature. */
export function AddToCandidaturesConfirmModal({
  isOpen,
  onClose,
  onConfirm,
}: AddToCandidaturesConfirmModalProps) {
  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title="Ajouter à mes candidatures"
      icon={<BriefcaseBusiness size={18} className="text-primary" />}
      size="md"
      alert
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            Annuler
          </Button>
          <div className="flex-1" />
          <Button type="button" onClick={onConfirm}>
            Confirmer
          </Button>
        </>
      }
    >
      <ModalDescription render={<div />} className="flex flex-col gap-2 px-6 py-5">
        <p>
          Voulez-vous ajouter cette offre à vos candidatures ? La fiche de poste,
          le CV et un résumé de l&apos;analyse (dans les notes) seront pré-remplis
          dans le formulaire.
        </p>
        <p>
          Une copie de l&apos;analyse, avec ses recommandations et la conversation
          avec l&apos;assistant, sera enregistrée avec cette candidature.
        </p>
      </ModalDescription>
    </Modal>
  )
}
