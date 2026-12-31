"use client"

import { useReadyConfetti } from "@/hooks/useReadyConfetti"
import { useTrackedAnalysis } from "@/hooks/useTrackedAnalysis"
import { cn } from "@/lib/utils"
import type { TrackedStatus } from "@/store/analysisTracker.store"
import { AnalysisIndicator } from "./AnalysisIndicator"
import { Logo } from "./Logo"

/** Changes only, and not every percent. */
const ANNOUNCED: Record<TrackedStatus, string> = {
  running: "Analyse en cours",
  ready: "Analyse terminée, le résultat est prêt",
  failed: "L'analyse a échoué",
  interrupted: "L'analyse a été interrompue",
}

/** The start of the top bar: the logo, or the analysis that has something to say, in its place. */
export function NavBrand({ scrolled }: { scrolled: boolean }) {
  const analysis = useTrackedAnalysis()
  useReadyConfetti(analysis)

  return (
    <>
      {/* Always there: a region that came with its text would not be read out. */}
      <span role="status" className="sr-only">{analysis && ANNOUNCED[analysis.status]}</span>
      {analysis ? (
        <AnalysisIndicator {...analysis} />
      ) : (
        <Logo className={cn("origin-left transition-transform duration-ample ease-douce", scrolled && "scale-94")} />
      )}
    </>
  )
}
