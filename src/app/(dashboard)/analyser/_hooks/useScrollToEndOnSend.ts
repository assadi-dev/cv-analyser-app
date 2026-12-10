"use client"

import { useEffect, useRef } from "react"
import { useMessageScroller } from "@/components/ui/message-scroller"
import type { ChatMessageItem } from "../_types"

/**
 * Brings the thread to its end when the person sends a message.
 *
 * The thread already follows the bottom on its own, but a reader who scrolled
 * up to re-read has opted out of that: without this, the question they just
 * sent — and the thinking that follows it — would appear out of sight. Sending
 * is also the sign they are back in the conversation, so following resumes.
 *
 * Only a message the person sends triggers it. Whatever arrives on its own (the
 * assistant's answer) still leaves a reader who scrolled up where they are.
 *
 * Must run inside a MessageScrollerProvider.
 */
export function useScrollToEndOnSend(messages: ChatMessageItem[]) {
  const { scrollToEnd } = useMessageScroller()

  const last = messages.at(-1)
  const sentId = last?.role === "user" ? last.id : null

  // What is already there when the thread mounts — a conversation reopened
  // from its history — is not a message being sent.
  const handledId = useRef(sentId)

  useEffect(() => {
    if (sentId === null || sentId === handledId.current) return

    handledId.current = sentId
    scrollToEnd({ behavior: "smooth" })
  }, [sentId, scrollToEnd])
}
