"use client"

import { Square } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Card } from "@/components/ui/Card"
import { MeterBar } from "@/components/ui/meter-bar"
import { useAnalyseStore, type AnalyseRun } from "@/store/analyse.store"
import { useStopAnalysis } from "../../_hooks/useStopAnalysis"
import { STEPS, stepAfter } from "../../_lib/analyse-steps"
import { labelWords } from "../../_lib/offer-words"
import { ScreenTitle } from "../ScreenTitle"
import { FoundWords } from "./FoundWords"
import { StepList } from "./StepList"

export function RunningScreen({ run }: { run: AnalyseRun }) {
  const offer = useAnalyseStore((state) => state.draft.jobDescription)
  const step = stepAfter(run.step)
  const stop = useStopAnalysis()

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <ScreenTitle title="On compare votre CV à l'offre" className="arrive">
        Chaque demande de l&apos;offre trouvée dans votre CV s&apos;affiche en bas.
      </ScreenTitle>
      <Card padding="sm" className="arrive rang-1 flex flex-col gap-4 overflow-hidden">
        <div className="flex items-center justify-between gap-4 text-lg font-bold">
          <h2 aria-live="polite">{STEPS.find(({ id }) => id === step)?.label}</h2>
          <span className="font-heading tabular-nums">{run.progress} %</span>
        </div>
        <MeterBar ratio={run.progress / 100} />
        <StepList step={step} />
        <div className="-mx-4 -mb-4 flex min-h-16 flex-wrap items-center gap-2 border-t bg-muted/50 p-4 text-sm">
          <span className="text-muted-foreground">Trouvé dans votre CV</span>
          <FoundWords words={labelWords(run.found, offer)} />
        </div>
      </Card>
      <Button variant="outline" className="arrive rang-2 self-center" loading={run.isStopping} onClick={stop}>
        {!run.isStopping && <Square aria-hidden="true" />}
        Arrêter l&apos;analyse
      </Button>
    </div>
  )
}
