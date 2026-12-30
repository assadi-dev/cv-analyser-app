import type { NextRequest } from "next/server"
import { apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"
import type { CandidatureMovePayload, CandidatureMoveResponse } from "@/types"

export const dynamic = "force-dynamic"

/** Changes the column of a card, its place in it, or both. */
export const PATCH = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params
  const body = (await req.json()) as CandidatureMovePayload
  return relay(req, (options) =>
    apiExternal.patch<CandidatureMoveResponse>(`/api/v1/candidatures/${encodeURIComponent(id)}/move`, body, options),
  )
}
