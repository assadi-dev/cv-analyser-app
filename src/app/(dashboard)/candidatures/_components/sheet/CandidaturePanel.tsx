"use client"

import { useState } from "react"
import { useCvs } from "@/hooks/useCvs"
import ModalPresence from "@/components/motion/ModalPresence"
import ViewSwitch from "@/components/motion/ViewSwitch"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { findVisible } from "@/lib/focus"
import type { BoardCard, CandidatureStatus } from "@/types"
import { useCandidature } from "../../_hooks/useCandidature"
import { useDeleteCandidature } from "../../_hooks/useDeleteCandidature"
import type { CandidatureStepId } from "../../_lib/candidature-steps"
import { EditCandidatureModal } from "../modals/EditCandidatureModal"
import { CvView } from "./CvView"
import { NotesView } from "./NotesView"
import { OfferView } from "./OfferView"
import { SheetOverview } from "./SheetOverview"
import type { SheetDocument } from "./types"

interface CandidaturePanelProps {
  card: BoardCard
  isOpen: boolean
  onClose: () => void
  /** Once it is out of sight. */
  onClosed: () => void
  onStatusChange: (status: CandidatureStatus) => void
}

/** The sheet of a candidature, its documents, and the modal that edits it. */
export function CandidaturePanel({ card, isOpen, onClose, onClosed, onStatusChange }: CandidaturePanelProps) {
  const { data, isError, refetch } = useCandidature(card.id)
  const { cvs } = useCvs()
  const { mutate: remove, isPending: isDeleting } = useDeleteCandidature()
  const [reading, setReading] = useState<SheetDocument | null>(null)
  const [returnTo, setReturnTo] = useState<SheetDocument | null>(null)
  const [hasEdited, setHasEdited] = useState(false)
  const [editedStep, setEditedStep] = useState<CandidatureStepId | null>(null)

  // The status and the notes also change here: the page has their latest value.
  const detail = data && { ...data, status: card.status, notes: card.notes }
  const subtitle = `${card.company_name}, ${card.job_title}`

  function read(next: SheetDocument) {
    setReturnTo(next)
    setReading(next)
  }

  const back = () => setReading(null)

  // Not `true`: a sheet opened from a link has nothing to go back to, and a deleted candidature is gone.
  const finalFocus = () =>
    editedStep === null &&
    (findVisible(`[data-open-card="${card.id}"]`) ?? findVisible("[data-add-candidature]") ?? document.getElementById("contenu"))

  function edit(step: CandidatureStepId = "company") {
    setReturnTo(null)
    setHasEdited(true)
    setReading(null)
    setEditedStep(step)
  }

  return (
    <>
      <Sheet
        // One at a time: the sheet comes back when the modal closes.
        open={isOpen && !editedStep}
        onOpenChange={(open, details) => {
          if (open) return
          // The toasts live outside: answering one is not leaving the sheet.
          const isToast = details.event.target instanceof Element && details.event.target.closest("[data-sonner-toaster]")
          if (reading && details.reason === "escape-key") {
            details.cancel()
            back()
          } else if (isToast) {
            details.cancel()
          } else {
            onClose()
          }
        }}
        onOpenChangeComplete={(open) => {
          if (!open && !isOpen) onClosed()
        }}
      >
        <SheetContent
          className="w-full max-w-md"
          initialFocus={hasEdited ? () => findVisible("[data-edit]") ?? true : undefined}
          finalFocus={finalFocus}
        >
          <ViewSwitch view={reading ?? "overview"} className="flex grow flex-col *:grow">
            {reading === "offer" && detail?.job_description ? (
              <OfferView subtitle={subtitle} text={detail.job_description} url={card.source_url} onBack={back} onEdit={() => edit("offer")} />
            ) : reading === "cv" && card.cv_id ? (
              <CvView
                cvId={card.cv_id}
                name={cvs.find((cv) => cv.id === card.cv_id)?.name ?? "CV joint"}
                onBack={back}
                onChange={() => edit("cv")}
              />
            ) : reading === "notes" ? (
              <NotesView card={card} subtitle={subtitle} onBack={back} />
            ) : (
              <SheetOverview
                card={card}
                detail={detail}
                isDetailError={isError && !data}
                onRetryDetail={() => void refetch()}
                returnTo={returnTo}
                isDeleting={isDeleting}
                onStatusChange={onStatusChange}
                onRead={read}
                onEdit={edit}
                onDelete={() => remove(card, { onSuccess: onClose })}
              />
            )}
          </ViewSwitch>
        </SheetContent>
      </Sheet>

      <ModalPresence>
        {editedStep && detail && (
          <EditCandidatureModal candidature={detail} initialStep={editedStep} onClose={() => setEditedStep(null)} />
        )}
      </ModalPresence>
    </>
  )
}
