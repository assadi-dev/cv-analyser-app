import type { NextRequest } from "next/server"
import { apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"

/** The welcome window was completed or skipped: it no longer opens by itself. */
export const POST = (req: NextRequest) =>
  relay(req, (options) => apiExternal.post<undefined>("/api/v1/preferences/welcome-seen", null, options))
