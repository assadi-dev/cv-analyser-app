"use client"

import { useQueryClient } from "@tanstack/react-query"
import { SCORE_STATS_QUERY_KEY } from "@/api/stats.api"
import { useBoardCache } from "@/app/(dashboard)/candidatures/_hooks/useBoardCache"
import { useToast } from "@/hooks/useToast"
import { StreamRefusedError, postForEvents } from "@/lib/event-stream"
import { logError } from "@/lib/logger"
import { useAnalyseStore, type AnalyseFailure } from "@/store/analyse.store"
import type { SSEEvent } from "@/types"
import { ANALYSE_STREAM_ENDPOINT, toAnalyseForm } from "../_api/analyse.api"
import { announceCancelled } from "../_lib/analyse-cancel"
import { CONNECTION_LOST, UNUSABLE_ANSWER, describeCvError, describeFailure } from "../_lib/analyse-failure"
import { stepAfter } from "../_lib/analyse-steps"

/**
 * Runs the analysis on the CV and the offer of the store.
 *
 * Everything goes to the store, so leaving the page does not lose it. If the
 * user has opened another analysis meanwhile, this one ends without touching it.
 * Stopping it is the job of `useStopAnalysis`.
 */
export function useRunAnalysis() {
  const queryClient = useQueryClient()
  const board = useBoardCache()
  const toast = useToast()

  return async function run() {
    const { draft, candidature, phase, start } = useAnalyseStore.getState()
    if (phase === "running") return

    const id = start()
    const controller = useAnalyseStore.getState().run!.controller
    /** The store, or null once it is about something else. */
    const current = () => {
      const state = useAnalyseStore.getState()
      return state.run?.id === id ? state : null
    }
    const cancelled = () => {
      const store = current()
      if (!store) return
      store.cancel()
      announceCancelled(toast)
    }
    const stop = (failure: Omit<AnalyseFailure, "step"> & Partial<Pick<AnalyseFailure, "step">>) => {
      const store = current()
      if (!store) return
      // A stream that ends while being stopped is stopped, not failed.
      if (store.run?.isStopping) return cancelled()
      const cvError = describeCvError(failure.code)
      if (cvError) return store.rejectCv(cvError)

      const failed = { ...failure, step: failure.step ?? stepAfter(store.run?.step ?? null) }
      store.fail(failed)
      // Said on every page: the analysis may end while the user is elsewhere.
      if (failed.cause === UNUSABLE_ANSWER) {
        const { title, text } = describeFailure(failed)
        toast.error(title, text, { id: "analyse-failed" })
      }
    }

    try {
      const events = postForEvents<SSEEvent>(
        ANALYSE_STREAM_ENDPOINT,
        toAnalyseForm(id, draft, candidature?.id),
        controller.signal,
      )
      for await (const event of events) {
        if (event.type === "progress") current()?.advance(event.step, event.progress, event.data.keywords_found)
        else if (event.type === "result") current()?.receive(event)
        else if (event.type === "cancelled") {
          cancelled()
          return
        } else if (event.type === "error") {
          logError(event.message, "useRunAnalysis")
          stop({ code: event.error_code, cause: event.cause, provider: event.provider, step: event.step ?? undefined })
          return
        } else {
          current()?.finish(event.analyse_id)
          if (candidature) toast.success("Analyse rattachée à la candidature")
          void board.refresh()
          void queryClient.invalidateQueries({ queryKey: [SCORE_STATS_QUERY_KEY] })
          return
        }
      }
      // The connection ended before the last event.
      stop({ code: CONNECTION_LOST })
    } catch (error) {
      if (controller.signal.aborted) return cancelled()
      logError(error, "useRunAnalysis")
      stop({ code: error instanceof StreamRefusedError ? error.code : CONNECTION_LOST })
    }
  }
}
