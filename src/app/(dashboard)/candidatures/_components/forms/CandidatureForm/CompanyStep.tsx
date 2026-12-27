"use client"

import { useFormContext, useWatch } from "react-hook-form"
import { platformChoices } from "@/lib/platforms"
import { useCandidatureSettingsStore } from "@/store/candidatureSettings.store"
import type { CandidatureFormValues } from "../../../_lib/candidature.schema"
import { CONTRACTS, WORK_MODES } from "../../../_lib/choices"
import { UNKNOWN } from "../../../_lib/describe-card"
import { STATUSES } from "../../../_lib/statuses"
import { ChoiceField } from "./ChoiceField"
import { TextField } from "./TextField"

const toOption = (value: string) => ({ value, label: value })
const CONTRACT_OPTIONS = CONTRACTS.map(toOption)

export function CompanyStep() {
  const { control } = useFormContext<CandidatureFormValues>()
  const platform = useWatch({ control, name: "source_platform" })
  const favorites = useCandidatureSettingsStore((state) => state.favoritePlatforms)
  const choices = platformChoices(favorites)
  // An older candidature can hold a platform that is not in the list.
  const platforms = !platform || choices.includes(platform) ? choices : [platform, ...choices]

  return (
    <div className="grid items-start gap-5 sm:grid-cols-2">
      <TextField name="company_name" label="Entreprise" maxLength={255} />
      <TextField name="company_city" label="Ville (facultatif)" maxLength={100} />
      <TextField name="job_title" label="Intitulé du poste" maxLength={255} />
      <ChoiceField name="status" label="Statut" options={STATUSES} />
      <ChoiceField name="contract_type" label="Contrat" none={UNKNOWN} options={CONTRACT_OPTIONS} />
      <ChoiceField name="work_mode" label="Mode de travail" none={UNKNOWN} options={WORK_MODES} />
      <ChoiceField name="source_platform" label="Plateforme" none={UNKNOWN} options={platforms.map(toOption)} />
      <TextField name="source_name" label="Nom de l'offre (facultatif)" maxLength={255} />
    </div>
  )
}
