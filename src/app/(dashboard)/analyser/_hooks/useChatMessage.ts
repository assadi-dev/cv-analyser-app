"use client"

import { useEffect, useRef, useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { StreamRefusedError, postForEvents } from "@/lib/event-stream"
import { logError } from "@/lib/logger"
import { useMessagesStore } from "@/store/useMessagesStore"
import type { ChatMessageSSEStepEvent } from "@/types"
import { CHAT_STREAM_ENDPOINT, stopAnswer } from "../_api/chat-message.api"

/** The answer on its way. */
interface PendingAnswer {
  /** What the model has thought so far, when it sends it. */
  reasoning: string
  /** Past the thinking: the answer itself is being written. */
  isAnswering: boolean
  /** Asked to stop, and not stopped yet. */
  isStopping: boolean
}

const ASKED: PendingAnswer = { reasoning: "", isAnswering: false, isStopping: false }

/** The request in flight: what of it is not drawn. */
interface Request {
  controller: AbortController
  /** The id the answer takes, chosen here to stop it. */
  messageId: string
  isStopping: boolean
  /** Received so far: shown if the answer is stopped. */
  content: string
  reasoning: string
}

/** Keeps what was received of a stopped answer, or marks its question when nothing was. */
function keepCancelled({ messageId, content, reasoning }: Request) {
  const { messages, addMessage, cancelMessage } = useMessagesStore.getState()
  const question = messages.at(-1)
  // The thread may be another one by now.
  if (question?.role !== "user") return
  if (!content) return cancelMessage(question.id)
  addMessage({
    id: messageId,
    role: "assistant",
    content,
    timestamp: new Date().toISOString(),
    ...(reasoning ? { reasoning } : {}),
    isCancelled: true,
  })
}

/** Asks questions about an analysis, follows the answers and stops them. */
export function useChatMessage(analyseId: string) {
  const messages = useMessagesStore((state) => state.messages)
  const [pending, setPending] = useState<PendingAnswer | null>(null)
  /** What the API said of the last answer lost, when it did. */
  const [lostCause, setLostCause] = useState<string | null>(null)
  const request = useRef<Request | null>(null)

  useEffect(() => () => request.current?.controller.abort(), [])

  /** The request, if it is still the one for this answer. */
  const requestOf = (messageId: string) => (request.current?.messageId === messageId ? request.current : null)

  const { mutate: askToStop } = useMutation({
    mutationFn: stopAnswer,
    onSuccess: ({ cancelled }, messageId) => {
      const current = requestOf(messageId)
      if (cancelled || !current) return
      // Too late: the whole answer is on its way.
      current.isStopping = false
      setPending((answer) => answer && { ...answer, isStopping: false })
    },
    onError: (error, messageId) => {
      logError(error, "useChatMessage")
      // Cutting the connection stops it too.
      requestOf(messageId)?.controller.abort()
    },
  })

  async function requestAnswer(question: string) {
    request.current?.controller.abort()
    const current: Request = {
      controller: new AbortController(),
      messageId: crypto.randomUUID(),
      isStopping: false,
      content: "",
      reasoning: "",
    }
    request.current = current
    const { signal } = current.controller
    const { conversation_id, setConversationId, addMessage } = useMessagesStore.getState()
    setPending(ASKED)
    setLostCause(null)
    /** The server said how it ended. */
    let isSettled = false

    try {
      const body = JSON.stringify({
        question,
        message_id: current.messageId,
        // An existing conversation knows its analysis already.
        ...(conversation_id ? { conversation_id } : { analyse_id: analyseId }),
      })
      for await (const event of postForEvents<ChatMessageSSEStepEvent>(CHAT_STREAM_ENDPOINT, body, signal)) {
        if (signal.aborted) break
        const { data } = event
        if (event.type === "start") {
          setConversationId(event.conversation_id)
        } else if (event.type === "reasoning") {
          // The thinking so far wins over adding up the chunks: a lost frame leaves no hole.
          current.reasoning = data?.reasoning ?? current.reasoning + (data?.chunk ?? "")
          const { reasoning } = current
          setPending((answer) => answer && { ...answer, reasoning })
        } else if (event.type === "token") {
          current.content = data?.content || current.content + (data?.chunk ?? "")
          setPending((answer) => answer && { ...answer, isAnswering: true })
        } else if (event.type === "complete" && data) {
          isSettled = true
          addMessage({
            id: data.id,
            role: "assistant",
            content: data.content,
            timestamp: data.timestamp,
            // Left out for a model that does not think.
            ...(data.reasoning ? { reasoning: data.reasoning } : {}),
          })
          break
        } else if (event.type === "cancelled") {
          isSettled = true
          setConversationId(event.conversation_id)
          keepCancelled(current)
          break
        } else if (event.type === "error") {
          isSettled = true
          logError(event.error ?? event.message, "useChatMessage")
          setLostCause(event.error_code ?? null)
          break
        }
      }
    } catch (error) {
      if (!signal.aborted) {
        logError(error, "useChatMessage")
        if (error instanceof StreamRefusedError) setLostCause(error.reason ?? null)
      }
    }
    // A stream that ends while being stopped is stopped, not lost.
    if (!isSettled && current.isStopping) keepCancelled(current)
    // Left, or asked anew: what is on screen is no longer about this request.
    else if (signal.aborted) return
    setPending(null)
  }

  const lastMessage = messages.at(-1)
  const isCancelled = !pending && Boolean(lastMessage?.isCancelled)
  /** The question whose answer can be asked for again: lost, or stopped. */
  const unanswered = pending
    ? null
    : lastMessage?.role === "user"
      ? lastMessage
      : isCancelled
        ? messages.at(-2)
        : null

  return {
    messages,
    isPending: pending !== null,
    isStopping: Boolean(pending?.isStopping),
    reasoning: pending?.reasoning ?? "",
    // A model that sends no thinking is never "done thinking": its wait stays one step.
    isReasoning: pending !== null && !(pending.isAnswering && pending.reasoning),
    /** The last question has no answer, and none is coming: cut, refused, or left behind. */
    isAnswerLost: !pending && lastMessage?.role === "user" && !isCancelled,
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
      if (!unanswered) return
      useMessagesStore.getState().reopen(unanswered.id)
      void requestAnswer(unanswered.content)
    },
    stop: () => {
      const current = request.current
      if (!pending || !current || current.isStopping) return
      current.isStopping = true
      setPending((answer) => answer && { ...answer, isStopping: true })
      askToStop(current.messageId)
    },
  }
}

export type Chat = ReturnType<typeof useChatMessage>
