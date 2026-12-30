"use client"

import { useEffect, useRef } from "react"
import { INDICATOR_ATTRIBUTE } from "@/lib/analysis-indicator"
import { loadConfetti, throwConfettiFrom } from "@/lib/confetti"
import { useAnalysisTracker } from "@/store/analysisTracker.store"
import type { TrackedView } from "./useTrackedAnalysis"

/** All around the button: a shot upwards would leave the screen at once. */
const AROUND = { particleCount: 60, spread: 360, startVelocity: 16, gravity: 0.7, scalar: 0.85 }

const isUnseen = (id: string) =>
  useAnalysisTracker.getState().analyses.some((analysis) => analysis.id === id && analysis.status === "ready")

/**
 * Confetti around the indicator when an analysis succeeds, once: not on the next
 * page, nor after a reload. None either for who was watching it: the score has its own.
 */
export function useReadyConfetti(analysis: TrackedView | null) {
  const id = analysis?.id
  const status = analysis?.status
  const runningId = useRef<string>(undefined)

  useEffect(() => {
    if (status === "running") {
      runningId.current = id
      // Fetched early, to be there on time.
      void loadConfetti().catch(() => undefined)
      return
    }
    const hasJustEnded = id !== undefined && runningId.current === id
    runningId.current = undefined
    if (!hasJustEnded || status !== "ready") return
    void throwConfettiFrom(() => (isUnseen(id) ? document.querySelector(`[${INDICATOR_ATTRIBUTE}=ready]`) : null), AROUND)
  }, [id, status])
}
