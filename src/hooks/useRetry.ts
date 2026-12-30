"use client"

import { useRef } from "react"

/**
 * Tries again what did not load in a part of the page. The button goes away with
 * the message, so the focus moves to that part (`zoneRef`, with `tabIndex={-1}`).
 */
export function useRetry<T extends HTMLElement>(refetch: () => unknown) {
  const zoneRef = useRef<T>(null)

  function retry() {
    zoneRef.current?.focus()
    void refetch()
  }

  return { zoneRef, retry }
}
