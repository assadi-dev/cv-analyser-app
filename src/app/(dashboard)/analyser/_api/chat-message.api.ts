import { api } from "@/lib/api"
import type { ChatMessageItem } from "../_types"
import type { ChatContextApiResponse, ChatHistoryApiResponse, MessageApiResponse } from "../_types/api"

export const CHAT_STREAM_ENDPOINT = "/api/ia/chat/stream"

export const CHAT_HISTORY_QUERY_KEY = "chat-history"
export const CHAT_CONTEXT_QUERY_KEY = "chat-context"

export const fetchChatHistory = (conversationId: string) =>
  api.get<ChatHistoryApiResponse>(`/api/chat/history/${conversationId}`)

/** Without an id, answers for the model a new conversation would use. */
export function fetchChatContext(conversationId?: string | null): Promise<ChatContextApiResponse> {
  const query = conversationId ? `?conversation_id=${encodeURIComponent(conversationId)}` : ""
  return api.get<ChatContextApiResponse>(`/api/chat/context${query}`)
}

/** A last answer cut short is left out: its question can be asked again, and the API then replaces it. */
export function toChatMessages(rows: MessageApiResponse[]): ChatMessageItem[] {
  return rows
    .filter((row, index) => index < rows.length - 1 || !row.is_partial)
    .map(({ id, role, content, created_at, reasoning }) => ({
      id,
      role,
      content,
      timestamp: created_at,
      // Left out, not null: a message without thinking stays as it was.
      ...(reasoning ? { reasoning } : {}),
    }))
}
