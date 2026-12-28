"use client"

import { useJobBoards } from "@/hooks/useJobBoards"
import { CONTRACTS, WORK_MODES } from "../../../_lib/choices"
import { NO_JOB_BOARD, UNKNOWN } from "../../../_lib/describe-card"
import { STATUSES } from "../../../_lib/statuses"
import { ChoiceField } from "./ChoiceField"
import { TextField } from "./TextField"

const toOption = (value: string) => ({ value, label: value })
const CONTRACT_OPTIONS = CONTRACTS.map(toOption)

export function CompanyStep() {
  const { jobBoards } = useJobBoards()
  // Favorites come first: the API sorts them.
  const boardOptions = jobBoards.map(({ id, name }) => ({ value: id, label: name }))

  return (
    <div className="grid items-start gap-5 sm:grid-cols-2">
      <TextField name="company_name" label="Entreprise" maxLength={255} />
      <TextField name="company_city" label="Ville (facultatif)" maxLength={100} />
      <TextField name="job_title" label="Intitulé du poste" maxLength={255} />
      <ChoiceField name="status" label="Statut" options={STATUSES} />
      <ChoiceField name="contract_type" label="Contrat" none={UNKNOWN} options={CONTRACT_OPTIONS} />
      <ChoiceField name="work_mode" label="Mode de travail" none={UNKNOWN} options={WORK_MODES} />
      <ChoiceField name="job_board_id" label="Job board" none={NO_JOB_BOARD} options={boardOptions} fallback="Chargement…" />
      <TextField name="source_name" label="Nom de l'offre (facultatif)" maxLength={255} />
    </div>
  )
}
