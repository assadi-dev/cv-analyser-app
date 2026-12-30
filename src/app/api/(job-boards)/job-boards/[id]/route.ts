import type { NextRequest } from "next/server"
import type { JobBoard } from "@/api/job-boards.api"
import { apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"

export const dynamic = "force-dynamic"

interface Context {
  params: Promise<{ id: string }>
}

const path = async ({ params }: Context) => `/api/v1/job-boards/${encodeURIComponent((await params).id)}`

export const PATCH = async (req: NextRequest, context: Context) => {
  const url = await path(context)
  const body = await req.json()
  return relay(req, (options) => apiExternal.patch<JobBoard>(url, body, options))
}

export const DELETE = async (req: NextRequest, context: Context) => {
  const url = await path(context)
  return relay(req, (options) => apiExternal.delete<{ message: string }>(url, options))
}
