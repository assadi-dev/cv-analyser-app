import type { NextRequest } from "next/server"
import type { JobBoard } from "@/api/job-boards.api"
import { apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"

export const dynamic = "force-dynamic"

export const GET = (req: NextRequest) =>
  relay(req, (options) => apiExternal.get<JobBoard[]>("/api/v1/job-boards", options))

export const POST = async (req: NextRequest) => {
  const body = await req.json()
  return relay(req, (options) => apiExternal.post<JobBoard>("/api/v1/job-boards", body, options))
}
