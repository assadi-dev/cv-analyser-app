import type { NextRequest } from "next/server"
import { apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"

export const dynamic = "force-dynamic"

/** The file of one of the user's CVs. */
export const GET = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params
  return relay(req, (options) => apiExternal.file(`/api/v1/cvs/${encodeURIComponent(id)}/file`, options))
}
