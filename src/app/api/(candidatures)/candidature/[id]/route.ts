import type { NextRequest } from "next/server"
import { apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"
import type { CandidatureDetail, CandidatureSummary } from "@/types"

export const dynamic = "force-dynamic"

interface Context {
  params: Promise<{ id: string }>
}

const path = async ({ params }: Context) => `/api/v1/candidatures/${encodeURIComponent((await params).id)}`

/** One candidature in full: the text of the offer and the contacts included. */
export const GET = async (req: NextRequest, context: Context) => {
  const url = await path(context)
  return relay(req, (options) => apiExternal.get<CandidatureDetail>(url, options))
}

/** Only the fields in the body change. */
export const PATCH = async (req: NextRequest, context: Context) => {
  const url = await path(context)
  const body = await req.json()
  return relay(req, (options) => apiExternal.patch<CandidatureSummary>(url, body, options))
}

export const DELETE = async (req: NextRequest, context: Context) => {
  const url = await path(context)
  return relay(req, (options) => apiExternal.delete<{ message: string }>(url, options))
}
