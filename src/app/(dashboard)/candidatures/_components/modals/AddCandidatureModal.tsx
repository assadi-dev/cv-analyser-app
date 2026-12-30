"use client"

import { findVisible } from "@/lib/focus"
import type { CandidatureFormValues } from "../../_lib/candidature.schema"
import { CandidatureWizardModal } from "./CandidatureWizardModal"

interface AddCandidatureModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (values: CandidatureFormValues) => void
  isPending: boolean
  /** Fills the form, from an analysis for instance. Read once, at each opening. */
  initialValues?: CandidatureFormValues
}

// The button of the empty page is gone once the first candidature is there: on to the new one.
const finalFocus = () => findVisible("[data-add-candidature]") ?? true

export function AddCandidatureModal({ isOpen, ...props }: AddCandidatureModalProps) {
  if (!isOpen) return null
  return <CandidatureWizardModal mode="create" title="Ajouter une candidature" finalFocus={finalFocus} {...props} />
}
