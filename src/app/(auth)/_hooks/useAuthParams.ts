"use client"

import { parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs"
import { LOGIN_REASONS, safePath } from "@/lib/login-url"

/** What the URL of the login and registration pages may carry. */
export function useAuthParams() {
  const [params] = useQueryStates({
    redirectTo: parseAsString,
    session: parseAsStringLiteral(LOGIN_REASONS),
    error: parseAsString,
  })

  return {
    /** Always a page of this application. */
    destination: safePath(params.redirectTo),
    reason: params.session,
    googleError: params.error,
  }
}
