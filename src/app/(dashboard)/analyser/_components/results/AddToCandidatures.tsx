"use client"

import { BriefcaseBusiness, Check } from "lucide-react"
import { AddCandidatureModal } from "@/app/(dashboard)/candidatures/_components/modals/AddCandidatureModal"
import { Button } from "@/components/ui/Button"
import { useAnalyseStore } from "@/store/analyse.store"
import type { Analyse } from "@/types"
import { useAddToCandidatures } from "../../_hooks/useAddToCandidatures"
import { AddToCandidaturesConfirmModal } from "../modals/AddToCandidaturesConfirmModal"

export function AddToCandidatures({ analyse }: { analyse: Analyse }) {
  const isSaved = useAnalyseStore((state) => state.isSaved)
  const flow = useAddToCandidatures(analyse)

  return (
    <>
      {isSaved ? (
        <p
          role="status"
          // Where the form sends the focus on closing: its button is gone.
          data-add-candidature
          tabIndex={-1}
          className="flex h-13 items-center justify-center gap-2.5 px-2 text-[17px] font-extrabold text-accent-foreground outline-none"
        >
          <Check className="size-5.5" aria-hidden="true" />
          Ajoutée à vos candidatures
        </p>
      ) : (
        <Button variant="outline" size="lg" onClick={flow.start}>
          <BriefcaseBusiness aria-hidden="true" />
          Ajouter à mes candidatures
        </Button>
      )}
      {/* Still there once saved: a modal taken away with its button could not give the focus back. */}
      <AddToCandidaturesConfirmModal isOpen={flow.isConfirmOpen} onClose={flow.close} onConfirm={flow.confirm} />
      <AddCandidatureModal
        isOpen={flow.isFormOpen}
        onClose={flow.close}
        onSubmit={flow.submit}
        isPending={flow.isPending}
        initialValues={flow.initialValues}
      />
    </>
  )
}
