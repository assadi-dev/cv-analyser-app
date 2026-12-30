import type { NextRequest } from "next/server"
import { z } from "zod"
import { ApiRequestError, apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"
import type { CV, CVSummary } from "@/types"
import { CvSchema } from "../dto/cv.dto"

export const dynamic = "force-dynamic"

interface Context {
  params: Promise<{ id: string }>
}

const path = async ({ params }: Context) => `/api/v1/cvs/${encodeURIComponent((await params).id)}`

const renameSchema = z.object({ name: z.string().trim().min(1).max(255) })

/** Renames a CV. */
export const PUT = (req: NextRequest, context: Context) =>
  relay(req, async (options): Promise<CVSummary> => {
    const body = renameSchema.safeParse(await req.json().catch(() => null))
    if (!body.success) throw new ApiRequestError(422, "VALIDATION_ERROR", "Invalid name")
    return CvSchema.parse(await apiExternal.put<CV>(await path(context), body.data, options))
  })

export const DELETE = (req: NextRequest, context: Context) =>
  relay(req, async (options) => apiExternal.delete(await path(context), options))
