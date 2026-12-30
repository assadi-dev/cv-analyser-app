import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"

export const dynamic = "force-dynamic"

/** Proxies POST /api/v1/analyses/{analyseId}/stop. */
export const POST = async (req: NextRequest, { params }: { params: Promise<{ analyseId: string }> }) => {
  // Checked here too: the value is interpolated into the backend path.
  const analyseId = z.string().uuid().safeParse((await params).analyseId)
  if (!analyseId.success) {
    return NextResponse.json({ error: { code: "BAD_REQUEST", message: "Invalid analysis id" } }, { status: 400 })
  }
  return relay(req, (options) => apiExternal.post(`/api/v1/analyses/${analyseId.data}/stop`, {}, options))
}
