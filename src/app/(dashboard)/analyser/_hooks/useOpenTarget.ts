"use client"

import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { logError } from "@/lib/logger"
import { useAnalyseStore, type AnalyserTarget } from "@/store/analyse.store"
import { ANALYSE_TARGET_QUERY_KEY } from "../_api/analyse.api"
import { loadTarget } from "../_lib/load-target"

/** Loads what the address names, then hands it to the store. Only while the page opens. */
export function useOpenTarget({ candidatureId, analyseId }: AnalyserTarget, isOpening: boolean) {
  const resolve = useAnalyseStore((state) => state.resolve)
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: [ANALYSE_TARGET_QUERY_KEY, candidatureId, analyseId],
    queryFn: () => loadTarget({ candidatureId, analyseId }),
    // The store keeps it from there: opening again reads it again.
    enabled: isOpening,
    staleTime: 0,
    gcTime: 0,
  })

  useEffect(() => {
    if (data && isOpening) resolve(data)
  }, [data, isOpening, resolve])

  useEffect(() => {
    if (error) logError(error, "useOpenTarget")
  }, [error])

  return { isError: Boolean(error), isRetrying: isFetching, retry: refetch }
}
