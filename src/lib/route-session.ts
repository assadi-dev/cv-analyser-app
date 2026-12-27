import { NextResponse } from "next/server"
import { ApiRequestError } from "@/lib/api"

/**
 * The 401 to answer when `error` means the session is over, or null. Without
 * it a route's catch-all 500 reads as an outage, and nobody is told to sign in.
 */
export function sessionExpiredResponse(error: unknown): NextResponse | null {
  if (!(error instanceof ApiRequestError) || error.status !== 401) return null
  return NextResponse.json({ error: { code: "UNAUTHORIZED", message: "Authentication required" } }, { status: 401 })
}
