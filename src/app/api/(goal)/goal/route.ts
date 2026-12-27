import type { NextRequest } from "next/server"
import { ApiRequestError, apiExternal } from "@/lib/api"
import { goalInputSchema } from "@/lib/goal/goal.schema"
import { relay, timezoneQuery } from "@/lib/relay"

export const dynamic = "force-dynamic"

export const GET = (req: NextRequest) => relay(req, (options) => apiExternal.get("/api/v1/goal", options))

export const PUT = (req: NextRequest) =>
  relay(req, async (options) => {
    const body = goalInputSchema.safeParse(await req.json().catch(() => null))
    if (!body.success) throw new ApiRequestError(422, "VALIDATION_ERROR", "Invalid goal")
    return apiExternal.put(`/api/v1/goal${timezoneQuery(req)}`, body.data, options)
  })

export const DELETE = (req: NextRequest) =>
  relay(req, (options) => apiExternal.delete<undefined>("/api/v1/goal", options))
