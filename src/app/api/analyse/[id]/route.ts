import type { NextRequest } from "next/server"
import { apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"

export const dynamic = "force-dynamic"

export const GET = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params
  return relay(req, (options) => apiExternal.get(`/api/v1/analyses/${encodeURIComponent(id)}/`, options))
}
