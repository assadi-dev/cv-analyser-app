"use client"

import { useState } from "react"
import type { BoardCard } from "@/types"

/** The rows ticked among those on screen: one that leaves the screen is no longer ticked. */
export function useCardSelection<Row extends { id: string } = BoardCard>(cards: Row[]) {
  const [ids, setIds] = useState<ReadonlySet<string>>(new Set())
  const selected = cards.filter((card) => ids.has(card.id))

  return {
    selected,
    has: (id: string) => ids.has(id),
    isAll: cards.length > 0 && selected.length === cards.length,
    toggle: (id: string, checked: boolean) =>
      setIds((old) => {
        const next = new Set(old)
        if (checked) next.add(id)
        else next.delete(id)
        return next
      }),
    toggleAll: (checked: boolean) => setIds(new Set(checked ? cards.map((card) => card.id) : [])),
  }
}

export type CardSelection = ReturnType<typeof useCardSelection>
