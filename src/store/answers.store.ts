import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

/** What the user did about a word their CV lacks. */
export type DemandAnswer = "added" | "skipped"
export type DemandAnswers = Record<string, DemandAnswer>

/** Analyses whose answers are kept. The oldest make room. */
const MAX_ANALYSES = 50

interface AnswersStore {
  byAnalyse: Record<string, DemandAnswers>
  answer: (analyseId: string, word: string, answer: DemandAnswer | null) => void
  /** A candidature gets its own copy of the analysis: the answers follow. */
  copy: (fromId: string, toId: string) => void
}

/** Kept in the browser: the API has nowhere to store them. */
export const useAnswersStore = create<AnswersStore>()(
  persist(
    (set) => ({
      byAnalyse: {},
      answer: (analyseId, word, answer) =>
        set(({ byAnalyse }) => {
          const { [analyseId]: current = {}, ...others } = byAnalyse
          const { [word]: _previous, ...rest } = current
          const answers = answer ? { ...rest, [word]: answer } : rest
          const kept = Object.entries(others).slice(-(MAX_ANALYSES - 1))
          return { byAnalyse: { ...Object.fromEntries(kept), [analyseId]: answers } }
        }),
      copy: (fromId, toId) =>
        set(({ byAnalyse }) => {
          const answers = byAnalyse[fromId]
          return answers ? { byAnalyse: { ...byAnalyse, [toId]: answers } } : {}
        }),
    }),
    { name: "cv-analyser:answers", storage: createJSONStorage(() => localStorage) },
  ),
)
