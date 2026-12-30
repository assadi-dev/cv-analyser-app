"use client"

import { useState } from "react"
import type { CandidatureDetail } from "@/types"
import { useUpdateCandidature } from "../../_hooks/useUpdateCandidature"
import { toFormValues, toUpdatePayload } from "../../_lib/candidature.mapper"
import type { CandidatureFormValues } from "../../_lib/candidature.schema"
import type { CandidatureStepId } from "../../_lib/candidature-steps"
import { CandidatureWizardModal } from "./CandidatureWizardModal"

interface EditCandidatureModalProps {
  candidature: CandidatureDetail
  initialStep: CandidatureStepId
  onClose: () => void
}

export function EditCandidatureModal({ candidature, initialStep, onClose }: EditCandidatureModalProps) {
  const { mutate: update, isPending } = useUpdateCandidature()
  // As it was at the opening: what changed is measured from there.
  const [original] = useState(candidature)

  function save(values: CandidatureFormValues) {
    const payload = toUpdatePayload(original, values)
    if (Object.keys(payload).length === 0) onClose()
    else update({ id: original.id, payload }, { onSuccess: onClose })
  }

  return (
    <CandidatureWizardModal
      mode="edit"
      title={`Modifier ${original.company_name}`}
      initialValues={toFormValues(original)}
      initialStep={initialStep}
      onSubmit={save}
      onClose={onClose}
      isPending={isPending}
      currentJobBoard={original.job_board}
    />
  )
}
