"use client"

import { useDroppable } from "@dnd-kit/core"
import AnimatedHeight from "@/components/motion/AnimatedHeight"
import { cn } from "@/lib/utils"
import type { BoardCard, CandidatureMovePayload } from "@/types"
import type { StatusConfig } from "../../_lib/statuses"
import { BoardCardItem } from "./BoardCardItem"
import { ColumnTitle, columnSurface } from "./ColumnTitle"

interface BoardColumnProps {
  status: StatusConfig
  cards: BoardCard[]
  /** Where the dragged card would land, when it is in this column. */
  target: CandidatureMovePayload | null
  order: string
  /** How many times a card was put down by hand: see `useLandings`. */
  landingOf: (id: string) => number
  /** Those just added. */
  newIds: string[]
  onOpen: (id: string) => void
  onMove: (id: string, to: CandidatureMovePayload) => void
}

export function BoardColumn({ status, cards, target, order, landingOf, newIds, onOpen, onMove }: BoardColumnProps) {
  const { setNodeRef } = useDroppable({ id: status.value })

  const flightOf = (id: string) => `card-${id}-${landingOf(id)}`
  const lineOf = (card: BoardCard) => {
    if (!target) return undefined
    if (card.id === target.after_id) return "above"
    return !target.after_id && card.id === target.before_id ? "below" : undefined
  }

  return (
    <section
      ref={setNodeRef}
      data-column={status.value}
      aria-label={status.label}
      className={cn(columnSurface, status.surface, "transition-colors", target && "border-primary/50")}
    >
      <ColumnTitle status={status} count={cards.length} />
      {cards.length > 0 ? (
        <AnimatedHeight isOpen>
          <ul className="flex flex-col gap-2.5">
            {cards.map((card, index) => (
              <BoardCardItem
                key={flightOf(card.id)}
                card={card}
                above={cards[index - 1]}
                below={cards[index + 1]}
                line={lineOf(card)}
                order={order}
                layoutId={flightOf(card.id)}
                isNew={newIds.includes(card.id)}
                onOpen={() => onOpen(card.id)}
                onMove={(to) => onMove(card.id, to)}
              />
            ))}
          </ul>
        </AnimatedHeight>
      ) : (
        <p className="flex flex-1 items-center justify-center rounded-[14px] border-2 border-dashed border-input/50 p-4 text-center text-sm text-muted-foreground">
          Rien ici pour le moment
        </p>
      )}
    </section>
  )
}
