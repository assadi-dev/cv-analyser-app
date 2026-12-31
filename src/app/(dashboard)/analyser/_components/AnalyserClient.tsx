"use client"

import { WarmBackground } from "@/components/layout/WarmBackground"
import LoadingSwap from "@/components/motion/LoadingSwap"
import { useAnalyseStore } from "@/store/analyse.store"
import { useAnalyserParams } from "../_hooks/useAnalyserParams"
import { useAnalyserPhase } from "../_hooks/useAnalyserPhase"
import { useConsultAnalysis } from "../_hooks/useConsultAnalysis"
import { useScreenFocus } from "../_hooks/useScreenFocus"
import { useWarmth } from "../_hooks/useWarmth"
import { AnalysisView } from "./AnalysisView"
import { OpeningScreen } from "./OpeningScreen"
import { PrepareScreen } from "./PrepareScreen"
import { FailedScreen } from "./run/FailedScreen"
import { RunningScreen } from "./run/RunningScreen"

export function AnalyserClient() {
  const params = useAnalyserParams()
  const phase = useAnalyserPhase(params)
  const run = useAnalyseStore((state) => state.run)
  const failure = useAnalyseStore((state) => state.failure)
  const analyse = useAnalyseStore((state) => state.analyse)
  const formKey = useAnalyseStore((state) => state.key)
  useScreenFocus(phase)
  useConsultAnalysis(phase)

  return (
    <>
      <WarmBackground level={useWarmth(phase)} />
      <LoadingSwap isLoading={phase === "opening"} skeleton={<OpeningScreen target={params} isOpening={phase === "opening"} />}>
        {phase === "form" && <PrepareScreen key={formKey} />}
        {phase === "running" && run && <RunningScreen run={run} />}
        {phase === "failed" && failure && <FailedScreen failure={failure} />}
        {phase === "results" && analyse && <AnalysisView key={analyse.id} analyse={analyse} params={params} />}
      </LoadingSwap>
    </>
  )
}
