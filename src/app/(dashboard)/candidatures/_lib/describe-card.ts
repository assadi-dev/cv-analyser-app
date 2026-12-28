import { formatShortDay } from "@/lib/dates"
import type { BoardCard } from "@/types"
import { workModeLabel } from "./choices"

export const UNKNOWN = "À préciser"
export const NO_JOB_BOARD = "Non renseigné"

const sentDay = (card: BoardCard) => card.sent_at && formatShortDay(new Date(card.sent_at))

/** "23 déc." */
export const describeSentAt = (card: BoardCard) => sentDay(card) ?? "Pas encore"

/** "CDI, hybride" */
export function describeJob(card: BoardCard): string {
  const mode = workModeLabel(card.work_mode)?.toLowerCase()
  if (!card.contract_type && !mode) return "Contrat et mode à préciser"
  return `${card.contract_type ?? "Contrat à préciser"}, ${mode ?? "mode à préciser"}`
}

/** "CDI, Nantes, envoyée le 22 déc.": only what is known. */
export function describeOnOneLine(card: BoardCard): string {
  const day = sentDay(card)
  return [card.contract_type, card.company_city, day && `envoyée le ${day}`].filter(Boolean).join(", ") || "Pas encore envoyée"
}
