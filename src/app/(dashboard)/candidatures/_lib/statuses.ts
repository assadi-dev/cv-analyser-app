import type { CandidatureStatus } from "@/types"

export interface StatusConfig {
  value: CandidatureStatus
  label: string
  /** The column of the board, and the pill on a row. */
  surface: string
  dot: string
  text: string
  /** Follows the name of the company once a card has arrived there. */
  reached: string
}

/** In the order of the tabs and of the columns. */
export const STATUSES: StatusConfig[] = [
  { value: "to_send", label: "À envoyer", surface: "bg-kanban-to-send", dot: "bg-neutral", text: "text-neutral-text", reached: "à envoyer" },
  { value: "sent", label: "Envoyée", surface: "bg-kanban-sent", dot: "bg-info", text: "text-info-text", reached: "candidature envoyée" },
  { value: "interview", label: "Entretien", surface: "bg-kanban-interview", dot: "bg-purple", text: "text-purple-text", reached: "entretien obtenu" },
  { value: "accepted", label: "Acceptée", surface: "bg-kanban-accepted", dot: "bg-success", text: "text-success-text", reached: "candidature acceptée" },
  { value: "rejected", label: "Refusée", surface: "bg-kanban-rejected", dot: "bg-danger", text: "text-danger-text", reached: "candidature refusée" },
]

export const STATUS_VALUES = STATUSES.map((status) => status.value)

const BY_VALUE = new Map(STATUSES.map((status) => [status.value, status]))

export const statusConfig = (value: CandidatureStatus) => BY_VALUE.get(value) as StatusConfig
