import type { BoardCard, CandidatureMovePayload, CandidatureStatus } from "@/types"
import { STATUS_VALUES } from "./statuses"

export type BoardColumns = Record<CandidatureStatus, BoardCard[]>

/** Every card, column after column. */
export const allCards = (columns: BoardColumns) => STATUS_VALUES.flatMap((status) => columns[status] ?? [])

function locate(columns: BoardColumns, cardId: string) {
  for (const status of STATUS_VALUES) {
    const index = (columns[status] ?? []).findIndex((card) => card.id === cardId)
    if (index >= 0) return { status, index }
  }
  return null
}

/** The move that puts a card exactly where it is: what undoes the next one. */
export function currentPlace(columns: BoardColumns, cardId: string): CandidatureMovePayload | null {
  const found = locate(columns, cardId)
  if (!found) return null
  const cards = columns[found.status]
  return {
    status: found.status,
    before_id: cards[found.index - 1]?.id ?? null,
    after_id: cards[found.index + 1]?.id ?? null,
  }
}

/** Applies a move the way the API does: see `CandidatureMovePayload`. */
export function placeCard(columns: BoardColumns, card: BoardCard, move: CandidatureMovePayload): BoardColumns {
  const next = Object.fromEntries(
    STATUS_VALUES.map((status) => [status, (columns[status] ?? []).filter((other) => other.id !== card.id)]),
  ) as BoardColumns

  const cards = next[move.status]
  const after = cards.findIndex((other) => other.id === move.after_id)
  const before = cards.findIndex((other) => other.id === move.before_id)
  const index = after >= 0 ? after : before >= 0 ? before + 1 : cards.length

  cards.splice(index, 0, card)
  return next
}

/** The card as it will be there. The API dates the sending: until it answers, that is now. */
export const withStatus = (card: BoardCard, status: CandidatureStatus): BoardCard => ({
  ...card,
  status,
  sent_at: status === "to_send" ? null : (card.sent_at ?? new Date().toISOString()),
})

/** Whether a move would change anything. */
export function isMove(columns: BoardColumns, cardId: string, move: CandidatureMovePayload): boolean {
  const from = locate(columns, cardId)
  if (!from) return false
  if (from.status !== move.status) return true
  const card = columns[from.status][from.index]
  return card !== undefined && locate(placeCard(columns, card, move), cardId)?.index !== from.index
}

/** 1 for the first card of its column, and how many there are. */
export function rankOf(columns: BoardColumns, cardId: string): { rank: number; total: number } | null {
  const found = locate(columns, cardId)
  return found && { rank: found.index + 1, total: columns[found.status].length }
}

/** Which cards are where, as one text: columns apart with "/", cards with "|". */
export const orderOf = (columns: BoardColumns) =>
  STATUS_VALUES.map((status) => (columns[status] ?? []).map(({ id }) => id).join("|")).join("/")
