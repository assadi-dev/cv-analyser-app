"use client"

import { useQuery } from "@tanstack/react-query"
import { JOB_BOARDS_QUERY_KEY, fetchFavoriteJobBoards } from "@/api/job-boards.api"

export function useFavoriteJobBoards() {
  const { data, isSuccess } = useQuery({
    queryKey: [JOB_BOARDS_QUERY_KEY, "favorites"],
    queryFn: fetchFavoriteJobBoards,
  })
  return { jobBoards: data ?? [], isLoaded: isSuccess }
}
