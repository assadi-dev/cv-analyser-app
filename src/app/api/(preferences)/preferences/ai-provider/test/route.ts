import type { NextRequest } from "next/server"
import { ApiRequestError, apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"
import { aiProviderPreferencesBodySchema } from "../schema"

/** Tests the settings of the body, and saves nothing. Without any, tests the ones already saved. */
export const POST = (req: NextRequest) =>
  relay(req, async (options) => {
    const body: unknown = await req.json().catch(() => null)
    const isDraft = typeof body === "object" && body !== null && Object.keys(body).length > 0
    const draft = isDraft ? aiProviderPreferencesBodySchema.safeParse(body) : null
    if (draft && !draft.success) throw new ApiRequestError(422, "VALIDATION_ERROR", "Invalid AI settings")
    return apiExternal.post("/api/v1/preferences/ai-provider/test", draft?.data ?? null, options)
  })
