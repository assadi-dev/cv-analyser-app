"use client"

import { useEffect, useRef } from "react"
import { useIsomorphicLayoutEffect } from "@/hooks/use-isomorphic-layout-effect"
import { isShowing, useAnalyseStore, type AnalyserPhase } from "@/store/analyse.store"
import type { AnalyserParams } from "./useAnalyserParams"

/**
 * Keeps the address and the analysis in step, both ways: a new address opens
 * what it names, and an analysis that starts, ends or closes changes the address.
 */
export function useAnalyserPhase({ candidatureId, analyseId, isChatOpen, closeChat, name }: AnalyserParams): AnalyserPhase {
  const phase = useAnalyseStore((state) => state.phase)
  const isShown = useAnalyseStore((state) => isShowing(state, { candidatureId, analyseId }))
  const shownCandidatureId = useAnalyseStore((state) => state.candidature?.id ?? null)
  const shownAnalyseId = useAnalyseStore((state) => state.analyse?.id ?? null)
  const open = useAnalyseStore((state) => state.open)

  const isArriving = useRef(true)
  useIsomorphicLayoutEffect(() => {
    open({ candidatureId, analyseId }, isArriving.current)
    isArriving.current = false
  }, [candidatureId, analyseId, open])

  const shown: AnalyserPhase = isShown ? phase : candidatureId || analyseId ? "opening" : "form"
  const isSettled = shown !== "opening"
  const wantedAnalyseId = shownCandidatureId ? null : shownAnalyseId
  const isNamed = candidatureId === shownCandidatureId && analyseId === wantedAnalyseId

  useEffect(() => {
    if (isSettled && !isNamed) name({ candidatureId: shownCandidatureId, analyseId: wantedAnalyseId })
  }, [isSettled, isNamed, shownCandidatureId, wantedAnalyseId, name])

  const isChatStray = isSettled && isChatOpen && shown !== "results"
  useEffect(() => {
    if (isChatStray) closeChat()
  }, [isChatStray, closeChat])

  return shown
}
