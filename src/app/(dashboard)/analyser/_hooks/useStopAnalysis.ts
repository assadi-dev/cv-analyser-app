"use client"

import { useMutation } from "@tanstack/react-query"
import { logError } from "@/lib/logger"
import { useAnalyseStore } from "@/store/analyse.store"
import { stopAnalysis } from "../_api/analyse.api"

/** The run on screen, if it is still this one. */
function runOf(analyseId: string) {
  const { run } = useAnalyseStore.getState()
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
      if (!cancelled && runOf(analyseId)) useAnalyseStore.getState().setStopping(false)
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
    setStopping(true)
    mutate(run.id)
  }
}
