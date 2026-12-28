"use client"

import { useEffect, useRef, type ComponentProps } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Modal } from "@/components/ui/Modal"
import type { BoardCard } from "@/types"
import { useCandidatureWizard, type CandidatureWizardOptions } from "../../_hooks/useCandidatureWizard"
import { CandidatureForm } from "../forms/CandidatureForm"

const FORM_ID = "candidature-form"

interface CandidatureWizardModalProps extends CandidatureWizardOptions {
  title: string
  isPending: boolean
  finalFocus?: ComponentProps<typeof Modal>["finalFocus"]
  currentJobBoard?: BoardCard["job_board"]
}

/** Mounted only while it is wanted: each opening starts from a new form. */
export function CandidatureWizardModal({ title, isPending, finalFocus, currentJobBoard, ...options }: CandidatureWizardModalProps) {
  const wizard = useCandidatureWizard(options)
  const { mode, stepIndex, isLast, isImporting, isLeaving, requestClose } = wizard

  return (
    <Modal
      open
      // Being saved: the answer decides.
      onClose={isPending ? () => undefined : requestClose}
      title={title}
      locked="outside"
      finalFocus={finalFocus}
      // One height for every step: the buttons stay under the pointer.
      className="h-[43rem] max-w-[46rem]"
      footer={
        isLeaving ? (
          <LeaveQuestion onStay={wizard.stay} onLeave={options.onClose} />
        ) : (
          <>
            <Button variant="outline" onClick={requestClose} disabled={isPending}>Annuler</Button>
            <div className="flex-1" />
            {mode === "create" && stepIndex > 0 && (
              <Button variant="outline" onClick={wizard.goPrevious} disabled={isPending} aria-label="Précédent">
                <ArrowLeft aria-hidden="true" />
                <span className="max-sm:hidden">Précédent</span>
              </Button>
            )}
            {/*
              Two buttons with their own keys, not one that changes type. "Suivant"
              shows the last step before the browser is done with the click: the
              same button, now of type submit, would save at once.
            */}
            {mode === "edit" || isLast ? (
              <Button key="submit" type="submit" form={FORM_ID} loading={isPending} disabled={isImporting}>
                {mode === "edit" ? "Enregistrer" : "Ajouter"}
              </Button>
            ) : (
              <Button key="next" onClick={wizard.goNext} disabled={isImporting}>
                Suivant
                <ArrowRight aria-hidden="true" />
              </Button>
            )}
          </>
        )
      }
    >
      <CandidatureForm formId={FORM_ID} wizard={wizard} currentJobBoard={currentJobBoard} />
    </Modal>
  )
}

function LeaveQuestion({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  const stayRef = useRef<HTMLButtonElement>(null)
  useEffect(() => stayRef.current?.focus(), [])

  return (
    <div role="alertdialog" aria-labelledby="leave-title" className="flex w-full flex-wrap items-center gap-3">
      <p id="leave-title" className="flex-1 font-bold max-sm:basis-full">Abandonner votre saisie&nbsp;?</p>
      <Button ref={stayRef} variant="outline" className="max-sm:flex-1" onClick={onStay}>Continuer</Button>
      <Button variant="danger" className="max-sm:flex-1" onClick={onLeave}>Abandonner</Button>
    </div>
  )
}
