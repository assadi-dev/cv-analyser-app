"use client"

import { parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs"
import type { AnalyserTarget } from "@/store/analyse.store"

/** What the page shows, kept in the address: a reload or a link gives the same thing. */
export function useAnalyserParams() {
  const [params, setParams] = useQueryStates({
    /** Opened from a candidature: the analysis gets attached to it. */
    candidature_id: parseAsString,
    analyse_id: parseAsString,
    vue: parseAsStringLiteral(["chat"]),
  })

  return {
    candidatureId: params.candidature_id,
    analyseId: params.analyse_id,
    isChatOpen: params.vue === "chat",
    // Its own step of the history: "back" leaves the chat, not the page.
    openChat: () => void setParams({ vue: "chat" }, { history: "push" }),
    closeChat: () => void setParams({ vue: null }),
    name: ({ candidatureId, analyseId }: AnalyserTarget) =>
      void setParams({ candidature_id: candidatureId, analyse_id: analyseId }),
  }
}

export type AnalyserParams = ReturnType<typeof useAnalyserParams>
