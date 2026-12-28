"use client"

import { useQueryClient } from "@tanstack/react-query"
import { JOB_BOARDS_QUERY_KEY } from "@/api/job-boards.api"
import { APPLICATION_STATS_QUERY_KEY } from "@/api/stats.api"
import { BOARD_QUERY_KEY, CANDIDATURE_QUERY_KEY } from "../../candidatures/_api/candidatures.api"

/** A renamed or deleted board also changes the candidatures and their statistics. */
export function useRefreshJobBoards() {
  const queryClient = useQueryClient()
  return () => {
    for (const key of [BOARD_QUERY_KEY, CANDIDATURE_QUERY_KEY, APPLICATION_STATS_QUERY_KEY]) {
      void queryClient.invalidateQueries({ queryKey: [key] })
    }
    return queryClient.invalidateQueries({ queryKey: [JOB_BOARDS_QUERY_KEY] })
  }
}
