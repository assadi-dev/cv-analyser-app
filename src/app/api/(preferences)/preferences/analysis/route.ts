import type { NextRequest } from "next/server"
import { z } from "zod"
import { ApiRequestError, apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"

const analysisBodySchema = z
  .object({ preferred_language: z.enum(["fr", "en"]), recommendation_detail: z.enum(["concise", "detailed"]) })
  .partial()

/** What the analyses are written like. Only the fields in the body change. */
export const PATCH = (req: NextRequest) =>
  relay(req, async (options) => {
    const body = analysisBodySchema.safeParse(await req.json().catch(() => null))
    if (!body.success) throw new ApiRequestError(422, "VALIDATION_ERROR", "Invalid preferences")
    return apiExternal.patch("/api/v1/preferences/analysis", body.data, options)
  })
