"use client"

import { useApplicationStats } from "@/hooks/useApplicationStats"
import { useGoal } from "@/hooks/useGoal"
import { useProfil } from "@/hooks/useProfil"
import { useScoreStats } from "@/hooks/useScoreStats"
import { useSetup } from "@/hooks/useSetup"
import { isWelcomeDue } from "../_lib/setup-window"

/**
 * What the page shows. The applications and the setup carry it: without them it
 * fails as a whole. The scores and the goal only take their own card down.
 */
export function useDashboard() {
  const setup = useSetup()
  const applications = useApplicationStats()
  const scores = useScoreStats()
  const goal = useGoal()
  // The settings themselves, only to say what is left to set.
  const needsProfil = setup.data !== undefined && (!setup.data.ai_configured || isWelcomeDue(setup.data))
  const profilQuery = useProfil({ enabled: needsProfil })

  function retry() {
    for (const query of [setup, applications, scores, goal]) {
      if (query.isError) void query.refetch()
    }
  }

  return {
    setup: setup.data,
    /** The cache may date from before a change made on another page. */
    isSetupFresh: setup.isFetchedAfterMount,
    applications: applications.data,
    scores,
    goal,
    profilQuery,
    // What is already on screen stays there when a later refresh fails.
    isError: (setup.isError && !setup.data) || (applications.isError && !applications.data),
    // Not `isPending`: it comes back when a failed query is tried again, and one
    // card would then hide the whole page.
    isFirstLoad: [setup, applications, scores, goal].some((query) => !query.isFetched) || (needsProfil && !profilQuery.isFetched),
    retry,
  }
}
