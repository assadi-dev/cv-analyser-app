"use client"

import { useDraggable } from "@dnd-kit/core"
import { motion } from "motion/react"
import { DURATION, EASE } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type { BoardCard, CandidatureMovePayload } from "@/types"
import { OpenCardButton } from "../OpenCardButton"
import { CardBody } from "./CardBody"
import { MoveMenu } from "./MoveMenu"

interface BoardCardItemProps {
  card: BoardCard
  above?: BoardCard
  below?: BoardCard
  /** Where the line shows that the dragged card will land. */
  line?: "above" | "below"
  order: string
  /** The same in two columns: the card flies from one to the other. */
  layoutId: string
  isNew: boolean
  onOpen: () => void
  onMove: (to: CandidatureMovePayload) => void
}

/** A card of the board. All of it can be grabbed; its buttons keep working. */
export function BoardCardItem({ card, above, below, line, order, layoutId, isNew, onOpen, onMove }: BoardCardItemProps) {
  // Without `attributes`: they make the whole card a button for the keyboard, which has the menu.
  const { listeners, setNodeRef, isDragging } = useDraggable({ id: card.id })

  return (
    <motion.li
      ref={setNodeRef}
      layoutId={layoutId}
      layout="position"
      layoutDependency={order}
      transition={{ layout: { duration: DURATION.long, ease: EASE.smooth } }}
      data-card={card.id}
      {...listeners}
      className={cn(
        "relative flex cursor-grab touch-manipulation flex-col gap-2.5 rounded-[14px] border bg-card p-3 select-none [-webkit-touch-callout:none]",
        "before:absolute before:inset-x-1 before:hidden before:h-1 before:rounded-full before:bg-primary",
        line && "before:block",
        line === "above" && "before:-top-[7px]",
        line === "below" && "before:-bottom-[7px]",
        isDragging && "opacity-40",
        isNew && "animate-ajoute",
      )}
    >
      <CardBody
        card={card}
        title={<OpenCardButton card={card} onOpen={onOpen} />}
        menu={<MoveMenu card={card} above={above} below={below} onMove={onMove} />}
      />
    </motion.li>
  )
}
