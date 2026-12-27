"use client"

import { useLayoutEffect, useRef } from "react"
import { DndContext, DragOverlay } from "@dnd-kit/core"
import { focusVisible } from "@/lib/focus"
import { cn } from "@/lib/utils"
import type { CandidatureMovePayload } from "@/types"
import { useBoardDrag } from "../../_hooks/useBoardDrag"
import type { MoveCandidature } from "../../_hooks/useMoveCandidature"
import type { BoardColumns } from "../../_lib/board"
import { STATUSES } from "../../_lib/statuses"
import { BoardColumn } from "./BoardColumn"
import { CardBody } from "./CardBody"
import { columnsGrid } from "./ColumnTitle"

interface BoardProps {
  /** What the search and the contract let through, in the order of the board. */
  columns: BoardColumns
  onOpen: (id: string) => void
  move: MoveCandidature
}

/** The candidatures by status. The order in a column is the user's own. */
export function Board({ columns, onOpen, move }: BoardProps) {
  const movedRef = useRef<string | null>(null)
  const { contextProps, dragged, target } = useBoardDrag(columns, (id, to) => move(id, to, { festive: true }))

  function moveWithMenu(id: string, to: CandidatureMovePayload) {
    movedRef.current = id
    move(id, to, { festive: true })
  }

  // In another column, the card is another element: the focus goes to its new button.
  useLayoutEffect(() => {
    if (!movedRef.current) return
    focusVisible(`[data-move-card="${movedRef.current}"]`)
    movedRef.current = null
  }, [columns])

  return (
    <DndContext {...contextProps}>
      <div className={cn(columnsGrid, "overflow-x-auto xl:overflow-visible", !dragged && "snap-x snap-mandatory")}>
        {STATUSES.map((status) => (
          <BoardColumn
            key={status.value}
            status={status}
            cards={columns[status.value]}
            target={target?.status === status.value ? target : null}
            onOpen={onOpen}
            onMove={moveWithMenu}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={null}>
        {dragged && (
          <div className="flex cursor-grabbing flex-col gap-2.5 rounded-[14px] border bg-card p-3 shadow-lg motion-safe:rotate-2">
            <CardBody card={dragged} title={<span className="leading-snug font-bold wrap-anywhere">{dragged.company_name}</span>} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
