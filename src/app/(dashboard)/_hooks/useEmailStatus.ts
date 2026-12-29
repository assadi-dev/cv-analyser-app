"use client"

import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { EMAIL_STATUS_QUERY_KEY, fetchEmailStatus } from "@/api/email-status.api"
import { logError } from "@/lib/logger"

/** Undefined until it is known, and when it cannot be read: the page then shows as usual. */
export function useEmailStatus() {
  const { data, error } = useQuery({
    queryKey: [EMAIL_STATUS_QUERY_KEY],
    queryFn: fetchEmailStatus,
    staleTime: Infinity,
    // The link of the e-mail opens another tab: this one catches up when the user comes back.
    refetchOnWindowFocus: ({ state }) => (state.data && state.data.daysLeft !== null ? "always" : false),
  })

  useEffect(() => {
    if (error) logError(error, "useEmailStatus")
  }, [error])

  return data
}
