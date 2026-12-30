import { api } from "@/lib/api"
import type { ChatMessageItem } from "../_types"
import type { ChatContextApiResponse, ChatHistoryApiResponse, MessageApiResponse, StopApiResponse } from "../_types/api"

export const CHAT_STREAM_ENDPOINT = "/api/ia/chat/stream"

export const CHAT_HISTORY_QUERY_KEY = "chat-history"
export const CHAT_CONTEXT_QUERY_KEY = "chat-context"

/** Asks the server to stop an answer on its way, and its call to the AI service. */
export const stopAnswer = (messageId: string) =>
  api.post<StopApiResponse>(`${CHAT_STREAM_ENDPOINT}/${messageId}/stop`, {})

export const fetchChatHistory = (conversationId: string) =>
  api.get<ChatHistoryApiResponse>(`/api/chat/history/${conversationId}`)

/** Without an id, answers for the model a new conversation would use. */
export function fetchChatContext(conversationId?: string | null): Promise<ChatContextApiResponse> {
  const query = conversationId ? `?conversation_id=${encodeURIComponent(conversationId)}` : ""
  return api.get<ChatContextApiResponse>(`/api/chat/context${query}`)
}

/**
 * A last answer cut by a lost connection is left out: its question can be asked
 * again, and the API then replaces it. One the user stopped stays.
 */
export function toChatMessages(rows: MessageApiResponse[]): ChatMessageItem[] {
  return rows
    .filter((row, index) => index < rows.length - 1 || !row.is_partial || row.is_cancelled)
    .map(({ id, role, content, created_at, reasoning, is_cancelled }) => ({
      id,
      role,
      content,
      timestamp: created_at,
      // Left out, not null: a message without thinking stays as it was.
      ...(reasoning ? { reasoning } : {}),
      ...(is_cancelled ? { isCancelled: true } : {}),
    }))
}
