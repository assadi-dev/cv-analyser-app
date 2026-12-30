"use client"

import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { logError } from "@/lib/logger"
import { useMessagesStore } from "@/store/useMessagesStore"
import { CHAT_HISTORY_QUERY_KEY, fetchChatHistory, toChatMessages } from "../_api/chat-message.api"

/** Brings back the conversation of a saved analysis, once: from there, the store has the latest. */
export function useChatHistory(conversationId: string | null) {
  const isLoaded = useMessagesStore((state) => state.conversation_id !== null)
  const setConversationId = useMessagesStore((state) => state.setConversationId)
  const setMessages = useMessagesStore((state) => state.setMessages)
  const isWanted = conversationId !== null && !isLoaded

  const { data, error, isFetching, refetch } = useQuery({
    queryKey: [CHAT_HISTORY_QUERY_KEY, conversationId],
    queryFn: () => fetchChatHistory(conversationId ?? ""),
    enabled: isWanted,
    staleTime: 0,
    gcTime: 0,
  })

  useEffect(() => {
    if (!isWanted || !data) return
    setMessages(toChatMessages(data.messages))
    setConversationId(conversationId)
  }, [isWanted, data, conversationId, setConversationId, setMessages])

  useEffect(() => {
    if (error) logError(error, "useChatHistory")
  }, [error])

  return {
    /** Nothing can be asked yet: the question would start another conversation. */
    isMissing: isWanted,
    isError: isWanted && Boolean(error) && !isFetching,
    reload: () => void refetch(),
  }
}
