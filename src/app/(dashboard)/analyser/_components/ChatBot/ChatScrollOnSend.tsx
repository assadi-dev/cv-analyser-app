"use client"

import type { ChatMessageItem } from "../../_types"
import { useScrollToEndOnSend } from "../../_hooks/useScrollToEndOnSend"

/**
 * Renders nothing: it exists so the hook runs inside the scroller's provider,
 * which the thread itself renders and so cannot call the hook from.
 */
export function ChatScrollOnSend({ messages }: { messages: ChatMessageItem[] }) {
  useScrollToEndOnSend(messages)
  return null
}
