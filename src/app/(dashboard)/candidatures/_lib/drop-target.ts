import type { CandidatureMovePayload, CandidatureStatus } from "@/types"

interface Box {
  left: number
  right: number
  top: number
  bottom: number
}

export interface ColumnBox {
  status: CandidatureStatus
  box: Box
  /** From top to bottom, without the card being dragged. */
  cards: { id: string; box: Box }[]
}

const distance = (x: number, { left, right }: Box) => (x < left ? left - x : x > right ? x - right : 0)

/**
 * Where a card held at this point would land: in the nearest column, above the
 * first card whose middle is lower. The height of the columns does not count,
 * so a card dropped under a short one still goes there.
 */
export function findDropTarget(point: { x: number; y: number }, columns: ColumnBox[]): CandidatureMovePayload | null {
  const column = columns.reduce<ColumnBox | null>(
    (nearest, next) => (!nearest || distance(point.x, next.box) < distance(point.x, nearest.box) ? next : nearest),
    null,
  )
  if (!column) return null

  const below = column.cards.findIndex(({ box }) => point.y < (box.top + box.bottom) / 2)
  const index = below < 0 ? column.cards.length : below
  return {
    status: column.status,
    before_id: column.cards[index - 1]?.id ?? null,
    after_id: column.cards[index]?.id ?? null,
  }
}
