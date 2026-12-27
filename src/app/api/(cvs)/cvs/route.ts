import type { NextRequest } from "next/server"
import { ApiRequestError, apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"
import type { CV, CVSummary } from "@/types"
import { CvSchema } from "./dto/cv.dto"

export const dynamic = "force-dynamic"

export const GET = (req: NextRequest) =>
  relay(req, async (options): Promise<CVSummary[]> => {
    const cvs = await apiExternal.get<CV[]>("/api/v1/cvs", options)
    return cvs.map((cv) => CvSchema.parse(cv))
  })

/**
 * Imports a CV: the file is kept by the API (on disk, plus a row in `cvs`),
 * unlike the one sent with an analysis, which is read and thrown away.
 */
export const POST = (req: NextRequest) =>
  relay(req, async (options): Promise<CVSummary> => {
    const file = (await req.formData()).get("file")
    if (!(file instanceof File)) throw new ApiRequestError(400, "BAD_REQUEST", "A file is required")

    const formData = new FormData()
    formData.append("file", file)
    const response = await apiExternal.multipart("/api/v1/cvs/upload", formData, options)
    return CvSchema.parse(await response.json())
  })
