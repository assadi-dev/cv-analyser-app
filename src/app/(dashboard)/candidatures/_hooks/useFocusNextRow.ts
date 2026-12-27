"use client"

import { useEffect, useRef } from "react"
import { focusVisible } from "@/lib/focus"
import type { BoardCard } from "@/types"

/**
 * Under a status tab, a candidature whose status changes leaves the list and
 * takes the focus with it: on to the one that comes next, else to the tab.
 */
export function useFocusNextRow(listed: BoardCard[]) {
  const watchedRef = useRef<{ id: string; index: number } | null>(null)

  // After every render: the row leaves a moment after the change.
  useEffect(() => {
    const watched = watchedRef.current
    if (!watched || listed.some((card) => card.id === watched.id)) return
    watchedRef.current = null
    const next = listed[Math.min(watched.index, listed.length - 1)]
    focusVisible(next ? `[data-open-card="${next.id}"]` : "[data-status-tab][data-pressed]")
  })

  /** Call it before the status changes. */
  return function watch(id: string) {
    watchedRef.current = { id, index: listed.findIndex((card) => card.id === id) }
  }
}
