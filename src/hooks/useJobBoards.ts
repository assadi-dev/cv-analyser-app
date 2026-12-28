"use client"

import { useQuery } from "@tanstack/react-query"
import { JOB_BOARDS_QUERY_KEY, fetchJobBoards } from "@/api/job-boards.api"

export function useJobBoards() {
  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: [JOB_BOARDS_QUERY_KEY],
    queryFn: fetchJobBoards,
  })
  return { jobBoards: data ?? [], isLoading, isError, isFetching, refetch }
}
