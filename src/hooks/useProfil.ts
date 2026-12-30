"use client"

import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { logError } from "@/lib/logger"
import { ME_QUERY_KEY, fetchMe } from "@/api/me.api"

/**
 * Read once per visit: the forms start from it, so it must be fresh, then not
 * change under what the user is typing.
 */
export function useProfil({ enabled = true }: { enabled?: boolean } = {}) {
  const { data, error, isFetching, isFetched, refetch } = useQuery({
    queryKey: [ME_QUERY_KEY],
    queryFn: fetchMe,
    enabled,
    staleTime: Infinity,
    gcTime: 0,
  })

  useEffect(() => {
    if (error) logError(error, "useProfil")
  }, [error])

  return { profil: data, isError: error !== null && !isFetching, isFetched, refetch }
}
