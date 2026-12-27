"use client"

import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { logError } from "@/lib/logger"
import { SIGN_IN_METHODS_QUERY_KEY, fetchSignInMethods } from "../_api/account.api"

export function useSignInMethods(): string[] {
  const { data, error } = useQuery({ queryKey: [SIGN_IN_METHODS_QUERY_KEY], queryFn: fetchSignInMethods })

  useEffect(() => {
    if (error) logError(error, "useSignInMethods")
  }, [error])

  return data ?? []
}
