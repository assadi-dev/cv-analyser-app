import type { FieldPath } from "react-hook-form"
import type { CandidatureFormValues } from "./candidature.schema"

export type CandidatureMode = "create" | "edit"

export type CandidatureStepId = "offer" | "cv" | "company" | "contacts" | "notes"

export interface CandidatureStep {
  id: CandidatureStepId
  label: string
  isOptional?: boolean
  /** Checked by "Suivant", and where a refused form comes back to. */
  fields: FieldPath<CandidatureFormValues>[]
}

export const CANDIDATURE_STEPS: CandidatureStep[] = [
  { id: "offer", label: "L'offre", fields: ["job_description", "source_url"] },
  { id: "cv", label: "Votre CV", fields: ["cv_id"] },
  {
    id: "company",
    label: "Entreprise",
    fields: [
      "company_name",
      "company_city",
      "job_title",
      "status",
      "contract_type",
      "work_mode",
      "source_platform",
      "source_name",
    ],
  },
  { id: "contacts", label: "Contacts", fields: ["contacts"] },
  { id: "notes", label: "Notes", isOptional: true, fields: ["notes"] },
]

export const stepIndexOf = (id: CandidatureStepId) => CANDIDATURE_STEPS.findIndex((step) => step.id === id)
