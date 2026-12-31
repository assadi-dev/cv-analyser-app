"use client"

import { useState } from "react"

/**
 * How many times each card was put down by hand. The hand already carried it to
 * its place: it must not fly there from where it was, even for one frame. A
 * card that has landed once more is therefore another element, with no past.
 * Undone, it is the same one, and flies back like any other.
 */
export function useLandings(order: string) {
  const [landings, setLandings] = useState<Record<string, number>>({})
  /** The card just released, until the board shows it in its place. */
  const [released, setReleased] = useState<{ id: string; order: string } | null>(null)
  if (released && released.order !== order) {
    setReleased(null)
    setLandings({ ...landings, [released.id]: (landings[released.id] ?? 0) + 1 })
  }

  return {
    landingOf: (id: string) => landings[id] ?? 0,
    land: (id: string) => setReleased({ id, order }),
    /** Another card, or this one, is about to move without the hand. */
    forget: () => setReleased(null),
  }
}
