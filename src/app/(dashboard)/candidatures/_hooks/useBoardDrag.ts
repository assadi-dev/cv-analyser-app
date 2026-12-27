"use client"

import { useState } from "react"
import {
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DndContextProps,
  type DragMoveEvent,
} from "@dnd-kit/core"
import type { BoardCard, CandidatureMovePayload, CandidatureStatus } from "@/types"
import { allCards, isMove, type BoardColumns } from "../_lib/board"
import { findDropTarget, type ColumnBox } from "../_lib/drop-target"
import { statusConfig } from "../_lib/statuses"

/** Measured on the page, not kept by dnd-kit: the columns scroll during a drag. */
function measureColumns(containers: Parameters<CollisionDetection>[0]["droppableContainers"], draggedId: string): ColumnBox[] {
  return containers.flatMap(({ id, node }) => {
    if (!node.current) return []
    const cards = [...node.current.querySelectorAll<HTMLElement>("[data-card]")]
      .filter((element) => element.dataset.card !== draggedId)
      .map((element) => ({ id: element.dataset.card as string, box: element.getBoundingClientRect() }))
    return [{ status: id as CandidatureStatus, box: node.current.getBoundingClientRect(), cards }]
  })
}

/** The nearest column, with the exact place in `data.target`. */
const detectTarget: CollisionDetection = ({ pointerCoordinates, droppableContainers, active }) => {
  if (!pointerCoordinates) return []
  const target = findDropTarget(pointerCoordinates, measureColumns(droppableContainers, String(active.id)))
  return target ? [{ id: target.status, data: { target } }] : []
}

/**
 * Drags a card with the mouse, or with the finger after a short press: a plain
 * swipe still scrolls. The keyboard has the "Déplacer" button of each card.
 */
export function useBoardDrag(columns: BoardColumns, onDrop: (cardId: string, to: CandidatureMovePayload) => void) {
  const [dragged, setDragged] = useState<BoardCard | null>(null)
  const [target, setTarget] = useState<CandidatureMovePayload | null>(null)

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
  )

  const cardOf = (id: string | number) => allCards(columns).find((card) => card.id === id)
  const nameOf = (id: string | number) => cardOf(id)?.company_name ?? "La candidature"
  const labelOf = (id: string | number) => statusConfig(id as CandidatureStatus).label

  /** Null where the card would not move: no line, and nothing happens on release. */
  function targetOf({ active, collisions }: Pick<DragMoveEvent, "active" | "collisions">) {
    const to = collisions?.[0]?.data?.target as CandidatureMovePayload | undefined
    return to && isMove(columns, String(active.id), to) ? to : null
  }

  function end() {
    setDragged(null)
    setTarget(null)
  }

  const contextProps: DndContextProps = {
    id: "candidatures",
    sensors,
    collisionDetection: detectTarget,
    onDragStart: ({ active }) => setDragged(cardOf(active.id) ?? null),
    onDragMove: (event) => setTarget(targetOf(event)),
    onDragEnd: (event) => {
      const to = targetOf(event)
      if (to) onDrop(String(event.active.id), to)
      end()
    },
    onDragCancel: end,
    accessibility: {
      screenReaderInstructions: { draggable: "Pour changer cette carte de place au clavier, utilisez son bouton Déplacer." },
      announcements: {
        onDragStart: ({ active }) => `${nameOf(active.id)} est prise.`,
        onDragOver: ({ active, over }) => over ? `${nameOf(active.id)} est au-dessus de la colonne ${labelOf(over.id)}.` : undefined,
        onDragEnd: ({ active, over }) => over ? `${nameOf(active.id)} est déposée dans la colonne ${labelOf(over.id)}.` : `${nameOf(active.id)} est reposée.`,
        onDragCancel: ({ active }) => `Déplacement annulé. ${nameOf(active.id)} reste à sa place.`,
      },
    },
  }

  return { contextProps, dragged, target }
}
