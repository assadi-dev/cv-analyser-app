"use client"

import { useEffect, useRef, useState } from "react"
import { StreamRefusedError, postForEvents } from "@/lib/event-stream"
import { logError } from "@/lib/logger"
import { useMessagesStore } from "@/store/useMessagesStore"
import type { ChatMessageSSEStepEvent } from "@/types"
import { CHAT_STREAM_ENDPOINT } from "../_api/chat-message.api"

/** The answer on its way. */
interface PendingAnswer {
  /** What the model has thought so far, when it sends it. */
  reasoning: string
  /** Past the thinking: the answer itself is being written. */
  isAnswering: boolean
}

const ASKED: PendingAnswer = { reasoning: "", isAnswering: false }

/** Asks questions about an analysis, and follows the answers. */
export function useChatMessage(analyseId: string) {
  const messages = useMessagesStore((state) => state.messages)
  const [pending, setPending] = useState<PendingAnswer | null>(null)
  /** What the API said of the last answer lost, when it did. */
  const [lostCause, setLostCause] = useState<string | null>(null)
  const request = useRef<AbortController | null>(null)

  useEffect(() => () => request.current?.abort(), [])

  async function requestAnswer(question: string) {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    const { signal } = controller
    const { conversation_id, setConversationId, addMessage } = useMessagesStore.getState()
    setPending(ASKED)
    setLostCause(null)

    try {
      const body = JSON.stringify(
        // An existing conversation knows its analysis already.
        conversation_id ? { question, conversation_id } : { question, analyse_id: analyseId },
      )
      for await (const event of postForEvents<ChatMessageSSEStepEvent>(CHAT_STREAM_ENDPOINT, body, signal)) {
        if (signal.aborted) return
        const { data } = event
        if (event.type === "start") {
          setConversationId(event.conversation_id)
        } else if (event.type === "reasoning") {
          // The thinking so far wins over adding up the chunks: a lost frame leaves no hole.
          setPending((current) => current && {
            ...current,
            reasoning: data?.reasoning ?? current.reasoning + (data?.chunk ?? ""),
          })
        } else if (event.type === "token") {
          setPending((current) => current && { ...current, isAnswering: true })
        } else if (event.type === "complete" && data) {
          addMessage({
            id: data.id,
            role: "assistant",
            content: data.content,
            timestamp: data.timestamp,
            // Left out for a model that does not think.
            ...(data.reasoning ? { reasoning: data.reasoning } : {}),
          })
          break
        } else if (event.type === "error") {
          logError(event.error ?? event.message, "useChatMessage")
          setLostCause(event.error_code ?? null)
          break
        }
      }
    } catch (error) {
      if (signal.aborted) return
      logError(error, "useChatMessage")
      if (error instanceof StreamRefusedError) setLostCause(error.reason ?? null)
    }
    if (!signal.aborted) setPending(null)
  }

  const lastMessage = messages.at(-1)
  const lostQuestion = !pending && lastMessage?.role === "user" ? lastMessage.content : null

  return {
    messages,
    isPending: pending !== null,
    reasoning: pending?.reasoning ?? "",
    // A model that sends no thinking is never "done thinking": its wait stays one step.
    isReasoning: pending !== null && !(pending.isAnswering && pending.reasoning),
    /** The last question has no answer, and none is coming: cut, refused, or left behind. */
    isAnswerLost: lostQuestion !== null,
    lostCause,
    ask: (question: string) => {
      useMessagesStore.getState().addMessage({
        id: crypto.randomUUID(),
        role: "user",
        content: question,
        timestamp: new Date().toISOString(),
      })
      void requestAnswer(question)
    },
    /** Asks the last question again, without typing it nor showing it twice. */
    retry: () => {
      if (lostQuestion !== null) void requestAnswer(lostQuestion)
    },
  }
}

export type Chat = ReturnType<typeof useChatMessage>
