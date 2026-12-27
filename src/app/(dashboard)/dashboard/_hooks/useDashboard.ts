"use client"

import { useApplicationStats } from "@/hooks/useApplicationStats"
import { useGoal } from "@/hooks/useGoal"
import { useScoreStats } from "@/hooks/useScoreStats"
import { useSetup } from "@/hooks/useSetup"

/**
 * What the page shows. The applications and the setup carry it: without them it
 * fails as a whole. The scores and the goal only take their own card down.
 */
export function useDashboard() {
  const setup = useSetup()
  const applications = useApplicationStats()
  const scores = useScoreStats()
  const goal = useGoal()

  function retry() {
    for (const query of [setup, applications, scores, goal]) {
      if (query.isError) void query.refetch()
    }
  }

  return {
    setup: setup.data,
    applications: applications.data,
    scores,
    goal,
    // What is already on screen stays there when a later refresh fails.
    isError: (setup.isError && !setup.data) || (applications.isError && !applications.data),
    // Not `isPending`: it comes back when a failed query is tried again, and one
    // card would then hide the whole page.
    isFirstLoad: [setup, applications, scores, goal].some((query) => !query.isFetched),
    retry,
  }
}
