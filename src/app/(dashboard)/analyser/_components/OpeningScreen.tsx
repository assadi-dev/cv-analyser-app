"use client"

import { RotateCcw, TriangleAlert } from "lucide-react"
import { PageMessage } from "@/components/layout/PageMessage"
import { Button } from "@/components/ui/Button"
import { useAnalyseStore, type AnalyserTarget } from "@/store/analyse.store"
import { useOpenTarget } from "../_hooks/useOpenTarget"
import { AnalyserSkeleton } from "./AnalyserSkeleton"

interface OpeningScreenProps {
  target: AnalyserTarget
  /** False while it fades over the analysis it has just opened. */
  isOpening: boolean
}

export function OpeningScreen({ target, isOpening }: OpeningScreenProps) {
  const { isError, isRetrying, retry } = useOpenTarget(target, isOpening)
  const reset = useAnalyseStore((state) => state.reset)

  if (!isError) return <AnalyserSkeleton onLeave={reset} />
  return (
    <PageMessage
      alert
      icon={TriangleAlert}
      title="Votre analyse ne se charge pas"
      actions={
        <>
          <Button size="lg" loading={isRetrying} onClick={() => void retry()}>
            {!isRetrying && <RotateCcw aria-hidden="true" />}
            Réessayer
          </Button>
          <Button size="lg" variant="outline" onClick={reset}>Analyser une autre offre</Button>
        </>
      }
    >
      Rien n&apos;est perdu. Vérifiez votre connexion, puis réessayez.
    </PageMessage>
  )
}
