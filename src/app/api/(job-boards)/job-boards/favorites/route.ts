import type { NextRequest } from "next/server"
import type { JobBoard } from "@/api/job-boards.api"
import { apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"

export const dynamic = "force-dynamic"

export const GET = (req: NextRequest) =>
  relay(req, (options) => apiExternal.get<JobBoard[]>("/api/v1/job-boards/favorites", options))
