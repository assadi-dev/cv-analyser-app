"use client"

import { useAnalyseStore, type AnalyserPhase } from "@/store/analyse.store"
import { useAnswersStore } from "@/store/answers.store"

/** From an empty form to an offer fully covered: see `WarmBackground`. */
export function useWarmth(phase: AnalyserPhase): number {
  const progress = useAnalyseStore((state) => state.run?.progress ?? 0)
  const analyse = useAnalyseStore((state) => state.analyse)
  const added = useAnswersStore((state) =>
    analyse ? Object.values(state.byAnalyse[analyse.id] ?? {}).filter((answer) => answer === "added").length : 0,
  )

  if (phase === "running") return (progress / 100) * 0.6
  if (phase !== "results" || !analyse) return 0
  const total = analyse.keywords_found.length + analyse.keywords_missing.length
  return 0.2 + 0.8 * (total > 0 ? (analyse.keywords_found.length + added) / total : 0.5)
}
