import type { NextRequest } from "next/server"
import { apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"

export const dynamic = "force-dynamic"

/** Every candidature at once. On its own path: a missing id must never end up here. */
export const DELETE = (req: NextRequest) =>
  relay(req, (options) => apiExternal.delete("/api/v1/candidatures/remove/all", options))
