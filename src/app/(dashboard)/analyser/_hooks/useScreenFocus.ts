"use client"

import { useEffect, useRef } from "react"
import { findVisible } from "@/lib/focus"
import type { AnalyserPhase } from "@/store/analyse.store"

/**
 * One screen takes the place of another, and the button that was pressed goes
 * with it. The focus then moves to the new title, or to the field to correct,
 * unless it is somewhere already.
 */
export function useScreenFocus(phase: AnalyserPhase) {
  const previous = useRef(phase)

  useEffect(() => {
    const from = previous.current
    previous.current = phase
    // Still loading: that is not a change the user asked for.
    if (from === phase || from === "opening" || phase === "opening") return
    if (document.activeElement && document.activeElement !== document.body) return
    window.scrollTo({ top: 0 })
    requestAnimationFrame(() =>
      (findVisible("main [aria-invalid=true]") ?? findVisible("[data-screen-title]"))?.focus({ preventScroll: true }),
    )
  }, [phase])
}
