"use client"

import { currentRun, useAnalyseStore } from "@/store/analyse.store"
import { useAnalysisTracker, type TrackedAnalysis } from "@/store/analysisTracker.store"

/** Its candidature, or itself: found there whatever else the Analyser page is showing. */
const hrefOf = ({ id, candidatureId }: TrackedAnalysis) =>
  candidatureId ? (`/analyser?candidature_id=${candidatureId}` as const) : (`/analyser?analyse_id=${id}` as const)

export type TrackedView = NonNullable<ReturnType<typeof useTrackedAnalysis>>

/** The analysis under way, or the last one whose end the user has not seen. */
export function useTrackedAnalysis() {
  const analysis = useAnalysisTracker(({ analyses }) => analyses.at(-1))
  const progress = useAnalyseStore((state) => currentRun(state)?.progress ?? 0)

  return analysis ? { id: analysis.id, status: analysis.status, progress, href: hrefOf(analysis) } : null
}
