import type { BoardCard, CandidatureStatus } from "@/types"

export interface CardRowsProps {
  cards: BoardCard[]
  onOpen: (id: string) => void
  onStatusChange: (id: string, status: CandidatureStatus) => void
}
