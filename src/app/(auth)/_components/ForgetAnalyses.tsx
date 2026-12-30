"use client"

import { useEffect } from "react"
import { useAnalysisTracker } from "@/store/analysisTracker.store"

/** On a page where no one is signed in, whichever way the session ended: the next user must not find the analyses of the last one. */
export function ForgetAnalyses() {
  const clear = useAnalysisTracker((state) => state.clear)
  useEffect(() => clear(), [clear])
  return null
}
