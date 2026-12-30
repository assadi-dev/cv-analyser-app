"use client"

import { useFavoriteJobBoards } from "@/hooks/useFavoriteJobBoards"
import type { BoardCard } from "@/types"
import { CONTRACTS, WORK_MODES } from "../../../_lib/choices"
import { NO_JOB_BOARD, UNKNOWN } from "../../../_lib/describe-card"
import { STATUSES } from "../../../_lib/statuses"
import { ChoiceField } from "./ChoiceField"
import { TextField } from "./TextField"

const toOption = (value: string) => ({ value, label: value })
const CONTRACT_OPTIONS = CONTRACTS.map(toOption)

export function CompanyStep({ currentJobBoard }: { currentJobBoard?: BoardCard["job_board"] }) {
  const { jobBoards, isLoaded } = useFavoriteJobBoards()
  // The one a candidature already has stays offered, favorite or not.
  const isMissing = currentJobBoard && !jobBoards.some(({ id }) => id === currentJobBoard.id)
  const boards = isMissing ? [currentJobBoard, ...jobBoards] : jobBoards
  const boardOptions = boards.map(({ id, name }) => ({ value: id, label: name }))

  return (
    <div className="grid items-start gap-5 sm:grid-cols-2">
      <TextField name="company_name" label="Entreprise" maxLength={255} />
      <TextField name="company_city" label="Ville (facultatif)" maxLength={100} />
      <TextField name="job_title" label="Intitulé du poste" maxLength={255} />
      <ChoiceField name="status" label="Statut" options={STATUSES} />
      <ChoiceField name="contract_type" label="Contrat" none={UNKNOWN} options={CONTRACT_OPTIONS} />
      <ChoiceField name="work_mode" label="Mode de travail" none={UNKNOWN} options={WORK_MODES} />
      <div className="flex flex-col gap-1.5">
        <ChoiceField name="job_board_id" label="Job board" none={NO_JOB_BOARD} options={boardOptions} fallback="Chargement…" />
        {isLoaded && jobBoards.length === 0 && (
          <p className="text-sm text-muted-foreground">Aucun favori. Ajoutez-en dans Paramètres, rubrique Candidatures.</p>
        )}
      </div>
      <TextField name="source_name" label="Nom de l'offre (facultatif)" maxLength={255} />
    </div>
  )
}
