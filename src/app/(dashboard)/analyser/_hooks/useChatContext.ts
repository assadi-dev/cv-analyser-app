"use client"

import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { useMessagesStore } from "@/store/useMessagesStore"
import { fetchChatContext } from "../_api/chat-message.api"
import { CHAT_CONTEXT_QUERY_KEY } from "../_api/queries"

/**
 * Model of the running discussion and how full its context window is.
 *
 * The figure moves when a reply lands, so the number of answers is part of the
 * key: each finished reply asks again, with no one having to invalidate from
 * the stream. The previous figure stays on screen meanwhile — a ring that
 * blinks empty after every answer would look broken.
 */
export function useChatContext() {
  const conversationId = useMessagesStore((state) => state.conversation_id)
  const answers = useMessagesStore((state) => state.messages.filter((m) => m.role === "assistant").length)

  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: [CHAT_CONTEXT_QUERY_KEY, conversationId, answers],
    queryFn: () => fetchChatContext(conversationId),
    placeholderData: keepPreviousData,
    // A provider that does not answer should not be asked three times in a row.
    retry: 1,
  })

  return { context: data, isLoading, isError, isFetching, refetch }
}
