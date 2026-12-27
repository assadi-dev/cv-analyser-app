"use client"

import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { logError } from "@/lib/logger"
import { ME_QUERY_KEY, fetchMe } from "../_api/profil.api"

/**
 * Read once per visit: the forms start from it, so it must be fresh, then not
 * change under what the user is typing.
 */
export function useProfil() {
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: [ME_QUERY_KEY],
    queryFn: fetchMe,
    staleTime: Infinity,
    gcTime: 0,
  })

  useEffect(() => {
    if (error) logError(error, "useProfil")
  }, [error])

  return { profil: data, isError: error !== null && !isFetching, refetch }
}
