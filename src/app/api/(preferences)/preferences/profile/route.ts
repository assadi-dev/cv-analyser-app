import type { NextRequest } from "next/server"
import { ApiRequestError, apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"
import { profileBodySchema } from "./schema"

export const PATCH = (req: NextRequest) =>
  relay(req, async (options) => {
    const body = profileBodySchema.safeParse(await req.json().catch(() => null))
    if (!body.success) throw new ApiRequestError(422, "VALIDATION_ERROR", "Invalid profile")
    return apiExternal.patch("/api/v1/preferences/profile", body.data, options)
  })
