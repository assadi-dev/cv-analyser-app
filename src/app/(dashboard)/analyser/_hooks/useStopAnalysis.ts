"use client"

import { useMutation } from "@tanstack/react-query"
import { logError } from "@/lib/logger"
import { currentRun, useAnalyseStore } from "@/store/analyse.store"
import { stopAnalysis } from "../_api/analyse.api"

/** The analysis under way, if it is still this one. */
function runOf(analyseId: string) {
  const run = currentRun(useAnalyseStore.getState())
  return run?.id === analyseId ? run : null
}

/**
 * Stops the running analysis. The server is asked, and its stream then ends
 * with a "cancelled" event, which `useRunAnalysis` reads.
 */
export function useStopAnalysis() {
  const { mutate } = useMutation({
    mutationFn: stopAnalysis,
    onSuccess: ({ cancelled }, analyseId) => {
      // Too late: the result is on its way.
      if (!cancelled) useAnalyseStore.getState().setStopping(analyseId, false)
    },
    onError: (error, analyseId) => {
      logError(error, "useStopAnalysis")
      // Cutting the connection stops it too.
      runOf(analyseId)?.controller.abort()
    },
  })

  return function stop() {
    const { run, setStopping } = useAnalyseStore.getState()
    if (!run || run.isStopping) return
    setStopping(run.id, true)
    mutate(run.id)
  }
}
