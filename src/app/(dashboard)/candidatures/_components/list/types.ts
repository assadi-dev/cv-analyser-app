import type { BoardCard, CandidatureStatus } from "@/types"
import type { CardSelection } from "../../_hooks/useCardSelection"

/** What can be asked of the candidatures of the list. */
export interface CardListProps {
  cards: BoardCard[]
  onOpen: (id: string) => void
  onStatusChange: (id: string, status: CandidatureStatus) => void
  onEdit: (card: BoardCard) => void
  onDelete: (cards: BoardCard[]) => void
}

export interface CardRowsProps extends Omit<CardListProps, "onDelete"> {
  onDelete: (card: BoardCard) => void
  selection: CardSelection
  /** The candidatures in their order, as one text: a row only moves when it changes. */
  order: string
  /** Those just added. */
  newIds: string[]
}
