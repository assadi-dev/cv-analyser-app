import type { NextRequest } from "next/server"
import { ApiRequestError, apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"
import { aiProviderPreferencesBodySchema } from "./schema"

export const PUT = (req: NextRequest) =>
  relay(req, async (options) => {
    const body = aiProviderPreferencesBodySchema.safeParse(await req.json().catch(() => null))
    if (!body.success) throw new ApiRequestError(422, "VALIDATION_ERROR", "Invalid AI settings")
    return apiExternal.put("/api/v1/preferences/ai-provider", body.data, options)
  })
