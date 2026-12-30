import type { NextRequest } from "next/server"
import { apiExternal } from "@/lib/api"
import { relay, timezoneQuery } from "@/lib/relay"

export const dynamic = "force-dynamic"

export const GET = (req: NextRequest) =>
  relay(req, (options) => apiExternal.get(`/api/v1/stats/applications${timezoneQuery(req)}`, options))
