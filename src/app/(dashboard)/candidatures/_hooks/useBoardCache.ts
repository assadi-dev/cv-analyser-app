"use client"

import { useQueryClient } from "@tanstack/react-query"
import { APPLICATION_STATS_QUERY_KEY, SETUP_QUERY_KEY } from "@/api/stats.api"
import type { KanbanBoardResponse } from "@/types"
import { BOARD_QUERY_KEY, CANDIDATURE_QUERY_KEY } from "../_api/candidatures.api"
import type { BoardColumns } from "../_lib/board"

/** The candidatures already loaded: read, changed in place, or read again. */
export function useBoardCache() {
  const queryClient = useQueryClient()

  return {
    read: () => queryClient.getQueryData<KanbanBoardResponse>([BOARD_QUERY_KEY])?.columns,

    write: (update: (columns: BoardColumns) => BoardColumns) =>
      queryClient.setQueryData<KanbanBoardResponse>(
        [BOARD_QUERY_KEY],
        (old) => old && { ...old, columns: update(old.columns) },
      ),

    /** Before writing: an answer already on its way would put the old state back. */
    pause: () => queryClient.cancelQueries({ queryKey: [BOARD_QUERY_KEY] }),

    /**
     * Everything a change to a candidature shows in, the goal of the week
     * included. Those just deleted are not asked for again.
     */
    refresh: (...deletedIds: string[]) =>
      Promise.all(
        [BOARD_QUERY_KEY, CANDIDATURE_QUERY_KEY, APPLICATION_STATS_QUERY_KEY, SETUP_QUERY_KEY].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key], predicate: ({ queryKey }) => !deletedIds.includes(queryKey[1] as string) }),
        ),
      ),
  }
}
