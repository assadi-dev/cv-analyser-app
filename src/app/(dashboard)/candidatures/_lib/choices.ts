import type { SelectOption } from "@/components/ui/select"
import type { ContractType, WorkMode } from "@/types"

export const CONTRACTS: ContractType[] = ["CDI", "CDD", "Freelance", "Stage", "Alternance"]

export const WORK_MODES: (SelectOption<WorkMode> & { label: string })[] = [
  { value: "remote", label: "Télétravail" },
  { value: "hybrid", label: "Hybride" },
  { value: "on-site", label: "Présentiel" },
]

export const PLATFORMS = [
  "LinkedIn",
  "Indeed",
  "France Travail",
  "Collective",
  "Welcome to the Jungle",
  "Monster",
  "JobTeaser",
  "Autre",
]

export const workModeLabel = (mode: WorkMode | null) => WORK_MODES.find((option) => option.value === mode)?.label ?? null
