import type { NextRequest } from "next/server"
import { apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"

/** Sends another link to confirm the address. */
export const POST = (req: NextRequest) =>
  relay(req, (options) => apiExternal.post<void>("/api/v1/auth/resend-verification", {}, options))
