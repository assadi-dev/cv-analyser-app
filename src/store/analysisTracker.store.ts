/**
 * The analyses the top bar has something to say about: the one under way, then
 * those that ended and that the user has not looked at yet.
 *
 * Kept in the browser, so that a reload does not lose them. Ids and codes only,
 * never a word of the CV nor of the offer: what is on screen is in `analyse.store`.
 */

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { holdTabLock, whenTabLockFree } from "@/lib/tab-lock"
import type { AnalyseFailure } from "./analyse.store"

export type TrackedStatus = "running" | "ready" | "failed" | "interrupted"

export interface TrackedAnalysis {
  id: string
  status: TrackedStatus
  candidatureId: string | null
  /** The id of a stored CV. */
  cvId: string | null
  failure: AnalyseFailure | null
}

interface AnalysisTracker {
  /** The oldest first. */
  analyses: TrackedAnalysis[]
  /** Under way when the page loaded: in another tab, or cut by the reload. */
  leftovers: TrackedAnalysis[]
  track: (analysis: Pick<TrackedAnalysis, "id" | "candidatureId" | "cvId">) => void
  settle: (id: string, status: "ready" | "failed", failure?: AnalyseFailure) => void
  /** The user has seen how it ended, or stopped it. */
  dismiss: (id: string) => void
  /** Finds out what became of the leftovers. */
  sortLeftovers: () => void
  /** The next user of this browser must find nothing. */
  clear: () => void
}

export const TRACKER_STORAGE = "cv-analyser:analyses"

type Stored = Pick<AnalysisTracker, "analyses">

const storage = createJSONStorage<Stored>(() => localStorage)
const lockOf = (id: string) => `${TRACKER_STORAGE}:${id}`

/** How long this tab has to show how it ended before another one says it is unseen. */
const GRACE = 1000

const releases = new Map<string, () => void>()

function hold(id: string) {
  const unlock = holdTabLock(lockOf(id))
  releases.set(id, () => setTimeout(unlock, GRACE))
}

function release(id: string) {
  releases.get(id)?.()
  releases.delete(id)
}

export const useAnalysisTracker = create<AnalysisTracker>()(
  persist(
    (set, get) => ({
      analyses: [],
      leftovers: [],

      track: (analysis) => {
        hold(analysis.id)
        set(({ analyses }) => ({ analyses: [...analyses, { ...analysis, status: "running", failure: null }] }))
      },

      settle: (id, status, failure) => {
        release(id)
        set(({ analyses }) => ({
          analyses: analyses.map((analysis) =>
            analysis.id === id ? { ...analysis, status, failure: failure ?? null } : analysis,
          ),
        }))
      },

      dismiss: (id) => {
        release(id)
        set(({ analyses }) => ({ analyses: analyses.filter((analysis) => analysis.id !== id) }))
      },

      sortLeftovers: () => {
        for (const { id } of get().leftovers) {
          whenTabLockFree(lockOf(id), () => {
            const stored = storage?.getItem(TRACKER_STORAGE)
            const kept = stored && "state" in stored ? stored.state.analyses.find((analysis) => analysis.id === id) : null
            set(({ analyses, leftovers }) => {
              if (!leftovers.some((analysis) => analysis.id === id)) return {}
              return {
                leftovers: leftovers.filter((analysis) => analysis.id !== id),
                // No tab is at work on it any more: still under way means cut.
                analyses: kept
                  ? [{ ...kept, status: kept.status === "running" ? "interrupted" : kept.status }, ...analyses]
                  : analyses,
              }
            })
          })
        }
      },

      clear: () => {
        for (const { id } of get().analyses) release(id)
        set({ analyses: [], leftovers: [] })
        storage?.removeItem(TRACKER_STORAGE)
      },
    }),
    {
      name: TRACKER_STORAGE,
      storage,
      partialize: ({ analyses, leftovers }) => ({ analyses: [...leftovers, ...analyses] }),
      merge: (stored, current) => {
        const analyses = (stored as Stored | undefined)?.analyses ?? []
        return {
          ...current,
          analyses: analyses.filter(({ status }) => status !== "running"),
          leftovers: analyses.filter(({ status }) => status === "running"),
        }
      },
      onRehydrateStorage: () => (state) => state?.sortLeftovers(),
    },
  ),
)
