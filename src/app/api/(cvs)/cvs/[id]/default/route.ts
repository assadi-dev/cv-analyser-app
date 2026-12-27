import type { NextRequest } from "next/server"
import { apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"

export const dynamic = "force-dynamic"

/** Makes this CV the default one, instead of the one that was. */
export const PUT = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params
  return relay(req, (options) => apiExternal.put(`/api/v1/cvs/set-default/${encodeURIComponent(id)}`, {}, options))
}
