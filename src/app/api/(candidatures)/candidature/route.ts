import type { NextRequest } from "next/server"
import { apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"
import type { CandidatureSummary } from "@/types"

export const dynamic = "force-dynamic"

export const POST = async (req: NextRequest) => {
  const body = await req.json()
  return relay(req, (options) => apiExternal.post<CandidatureSummary>("/api/v1/candidatures", body, options))
}
