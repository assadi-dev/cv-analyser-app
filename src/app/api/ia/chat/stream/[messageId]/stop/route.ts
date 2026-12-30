import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"

export const dynamic = "force-dynamic"

/** Proxies POST /api/v1/chat/messages/{messageId}/stop. */
export const POST = async (req: NextRequest, { params }: { params: Promise<{ messageId: string }> }) => {
  // Checked here too: the value is interpolated into the backend path.
  const messageId = z.string().uuid().safeParse((await params).messageId)
  if (!messageId.success) {
    return NextResponse.json({ error: { code: "BAD_REQUEST", message: "Invalid message id" } }, { status: 400 })
  }
  return relay(req, (options) => apiExternal.post(`/api/v1/chat/messages/${messageId.data}/stop`, {}, options))
}
