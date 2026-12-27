import type { NextRequest } from "next/server"
import type { MessageApiResponse } from "@/app/(dashboard)/analyser/_types/api"
import { apiExternal } from "@/lib/api"
import { relay } from "@/lib/relay"

export const dynamic = "force-dynamic"

/** The most the API gives at once. */
const PAGE_SIZE = 100

interface MessagesPage {
  items: MessageApiResponse[]
  pages: number
}

/** The whole conversation: the API gives it by pages, the oldest messages first. */
export const GET = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const url = `/api/v1/chat/conversations/${encodeURIComponent((await params).id)}/messages`
  return relay(req, async (options) => {
    const messages: MessageApiResponse[] = []
    let pages = 1
    for (let page = 1; page <= pages; page++) {
      const answer = await apiExternal.get<MessagesPage>(`${url}?page=${page}&page_size=${PAGE_SIZE}`, options)
      messages.push(...answer.items)
      pages = answer.pages
    }
    return { messages }
  })
}
