"use client"

import { useEffect } from "react"
import { useToast } from "@/hooks/useToast"
import { INDICATOR_ATTRIBUTE } from "@/lib/analysis-indicator"
import { throwConfettiFrom } from "@/lib/confetti"
import { focusVisible } from "@/lib/focus"
import { useAnalyseStore, type AnalyserPhase } from "@/store/analyse.store"
import { useAnalysisTracker } from "@/store/analysisTracker.store"
import { UNUSABLE_ANSWER, describeFailure } from "../_lib/analyse-failure"

const FROM_SCORE = { particleCount: 80, spread: 80, startVelocity: 30 }

/**
 * How the analysis ended is now on screen: the top bar has nothing left to say
 * about it. What a toast adds waits for this too, so that nothing pops up on
 * another page.
 */
export function useConsultAnalysis(phase: AnalyserPhase) {
  const runId = useAnalyseStore((state) => state.runId)
  const isLost = useAnalyseStore((state) => state.lost !== null)
  const analysis = useAnalysisTracker(({ analyses }) => analyses.find(({ id }) => id === runId))
  const toast = useToast()

  useEffect(() => {
    if (!analysis || analysis.status === "running" || phase === "opening" || phase === "running") return
    // The address has just changed: this render is still about what was there before.
    if (useAnalyseStore.getState().runId !== analysis.id) return
    const { analyses, dismiss } = useAnalysisTracker.getState()
    if (!analyses.includes(analysis)) return

    // Seen for the first time: an analysis opened again later throws nothing.
    if (phase === "results" && analysis.status === "ready") {
      void throwConfettiFrom(() => document.querySelector("[data-score]"), FROM_SCORE)
    }
    if (phase === "results" && analysis.candidatureId) toast.success("Analyse rattachée à la candidature")
    if (!isLost && analysis.failure?.cause === UNUSABLE_ANSWER) {
      const { title, text } = describeFailure(analysis.failure)
      toast.error(title, text, { id: "analyse-failed" })
    }
    // The indicator that brought the user here goes away: the focus must not go with it.
    const hadFocus = document.activeElement?.closest(`[${INDICATOR_ATTRIBUTE}]`)
    dismiss(analysis.id)
    if (hadFocus) focusVisible("[data-screen-title]")
  }, [analysis, isLost, phase, toast])
}
