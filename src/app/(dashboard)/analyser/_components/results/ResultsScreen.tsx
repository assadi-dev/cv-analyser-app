"use client"

import { MessageCircle, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { useAnalyseStore } from "@/store/analyse.store"
import type { Analyse } from "@/types"
import type { Demands } from "../../_hooks/useDemands"
import { ScreenTitle } from "../ScreenTitle"
import { AddToCandidatures } from "./AddToCandidatures"
import { AdviceCard } from "./AdviceCard"
import { DemandsCard } from "./DemandsCard"
import { RecommendationsCard } from "./RecommendationsCard"
import { ScoreCard } from "./ScoreCard"

interface ResultsScreenProps {
  analyse: Analyse
  demands: Demands
  onOpenChat: () => void
}

export function ResultsScreen({ analyse, demands, onOpenChat }: ResultsScreenProps) {
  const isFromCandidature = useAnalyseStore((state) => state.candidature !== null)
  const reset = useAnalyseStore((state) => state.reset)
  const edit = useAnalyseStore((state) => state.edit)
  const { isReady } = demands.summary

  return (
    <div className="grid grid-cols-1 gap-4 *:min-w-0 lg:grid-cols-12">
      <div className="arrive mb-1 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 lg:col-span-12">
        <ScreenTitle title="Résultat de l'analyse" />
        <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col-reverse">
          <Button variant="outline" size="lg" onClick={reset}>Analyser une autre offre</Button>
          {!isFromCandidature && <AddToCandidatures analyse={analyse} />}
          {isReady && (
            <Button size="lg" onClick={edit}>
              <RotateCcw aria-hidden="true" />
              Relancer l&apos;analyse
            </Button>
          )}
        </div>
      </div>
      <div className="arrive rang-1 flex flex-col gap-4 lg:col-span-5">
        <ScoreCard analyse={analyse} />
        <DemandsCard {...demands} />
      </div>
      <div className="flex flex-col gap-4 lg:col-span-7">
        <AdviceCard {...demands} />
        {analyse.recommandations.length > 0 && <RecommendationsCard recommendations={analyse.recommandations} className="arrive rang-2 flex-1" />}
      </div>
      <Button
        data-open-chat
        size="lg"
        variant="outline"
        onClick={onOpenChat}
        className="arrive rang-3 fixed right-4 bottom-5 z-10 max-sm:w-13 max-sm:px-0 md:right-8 md:bottom-7"
      >
        <MessageCircle aria-hidden="true" />
        <span className="max-sm:sr-only">Poser une question</span>
      </Button>
    </div>
  )
}
