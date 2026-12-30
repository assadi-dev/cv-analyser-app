"use client"

import { useQueryClient } from "@tanstack/react-query"
import { SCORE_STATS_QUERY_KEY } from "@/api/stats.api"
import { useBoardCache } from "@/app/(dashboard)/candidatures/_hooks/useBoardCache"
import { useToast } from "@/hooks/useToast"
import { StreamRefusedError, postForEvents } from "@/lib/event-stream"
import { logError } from "@/lib/logger"
import { watchPageLeaving } from "@/lib/page-leaving"
import { currentRun, useAnalyseStore, type AnalyseFailure } from "@/store/analyse.store"
import { useAnalysisTracker } from "@/store/analysisTracker.store"
import type { SSEEvent } from "@/types"
import { ANALYSE_STREAM_ENDPOINT, toAnalyseForm } from "../_api/analyse.api"
import { announceCancelled } from "../_lib/cancelled"
import { CONNECTION_LOST, describeCvError } from "../_lib/analyse-failure"
import { stepAfter } from "../_lib/analyse-steps"

/**
 * Runs the analysis on the CV and the offer of the store.
 *
 * Everything goes to the store, so leaving the page does not lose it, nor does
 * opening another candidature. The top bar follows it through the tracker, and
 * `useConsultAnalysis` takes over once the user sees how it ended.
 * Stopping it is the job of `useStopAnalysis`.
 */
export function useRunAnalysis() {
  const queryClient = useQueryClient()
  const board = useBoardCache()
  const toast = useToast()

  return async function run() {
    const store = useAnalyseStore.getState()
    const tracker = useAnalysisTracker.getState()
    // One at a time, on screen or not.
    if (currentRun(store)) return

    const { draft, candidature } = store
    const id = store.start()
    tracker.track({ id, candidatureId: candidature?.id ?? null, cvId: draft.cv })
    const current = () => {
      const found = currentRun(useAnalyseStore.getState())
      return found?.id === id ? found : null
    }
    const { controller } = current()!

    const cancelled = () => {
      store.cancel(id)
      tracker.dismiss(id)
      announceCancelled(toast)
    }
    const stop = (failure: Omit<AnalyseFailure, "step"> & Partial<Pick<AnalyseFailure, "step">>) => {
      const run = current()
      // A stream that ends while being stopped is stopped, not failed.
      if (run?.isStopping) return cancelled()
      const failed = { ...failure, step: failure.step ?? stepAfter(run?.step ?? null) }
      const cvError = describeCvError(failure.code)
      if (cvError) store.rejectCv(id, cvError)
      else store.fail(id, failed)
      tracker.settle(id, "failed", failed)
    }

    const page = watchPageLeaving()
    const cut = () => page.ifStaying(() => stop({ code: CONNECTION_LOST }))

    try {
      const events = postForEvents<SSEEvent>(
        ANALYSE_STREAM_ENDPOINT,
        toAnalyseForm(id, draft, candidature?.id),
        controller.signal,
      )
      for await (const event of events) {
        if (event.type === "progress") store.advance(id, event.step, event.progress, event.data.keywords_found)
        else if (event.type === "result") store.receive(id, event)
        else if (event.type === "cancelled") {
          cancelled()
          return
        } else if (event.type === "error") {
          logError(event.message, "useRunAnalysis")
          stop({ code: event.error_code, cause: event.cause, provider: event.provider, step: event.step ?? undefined })
          return
        } else {
          store.finish(id, event.analyse_id)
          tracker.settle(id, "ready")
          void board.refresh()
          void queryClient.invalidateQueries({ queryKey: [SCORE_STATS_QUERY_KEY] })
          return
        }
      }
      // The connection ended before the last event.
      cut()
    } catch (error) {
      if (controller.signal.aborted) return cancelled()
      logError(error, "useRunAnalysis")
      if (error instanceof StreamRefusedError) stop({ code: error.code })
      else cut()
    } finally {
      page.end()
    }
  }
}
