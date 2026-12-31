"use client"

import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { logError } from "@/lib/logger"
import { ME_QUERY_KEY, fetchMe } from "@/api/me.api"

/**
 * Read once, then kept up to date by whatever saves a setting: the forms start
 * from it, so it must not change under what the user is typing. A change made in
 * another tab shows after a reload.
 */
export function useProfil({ enabled = true }: { enabled?: boolean } = {}) {
  const { data, error, isFetching, isFetched, refetch } = useQuery({
    queryKey: [ME_QUERY_KEY],
    queryFn: fetchMe,
    enabled,
    staleTime: Infinity,
  })

  useEffect(() => {
    if (error) logError(error, "useProfil")
  }, [error])

  return { profil: data, isError: error !== null && !isFetching, isFetched, refetch }
}
