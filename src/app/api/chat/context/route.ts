import type { NextRequest } from "next/server"
import { apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"

export const dynamic = "force-dynamic"

/** Without `conversation_id`, answers for the model of a new conversation. */
export const GET = async (req: NextRequest) => {
  const conversationId = req.nextUrl.searchParams.get("conversation_id")
  const query = conversationId ? `?conversation_id=${encodeURIComponent(conversationId)}` : ""
  return relay(req, (options) => apiExternal.get(`/api/v1/chat/context${query}`, options))
}
