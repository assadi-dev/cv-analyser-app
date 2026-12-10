"use client"

import { useAnalyseStore } from "@/store/analyse.store"
import { useEffect, useState, useTransition } from "react"
import { ChatMessageItem } from "../_types"
import { useToast } from "@/hooks/useToast"
import { ChatMessageSSEStepEvent, SSEEvent, SSEResultEvent } from "@/types"
import { logError } from "@/lib/logger"
import { useMessagesStore } from "@/store/useMessagesStore"
import { useChatSSE } from "@/hooks/useChatSSE"

export const CHAT_STREAM_ENDPOINT = "/api/ia/chat/stream"


export const useChatMessage = () => {
    const [isPending, setIsPending] = useState<boolean>(false)
    // The thinking of the answer on its way, and whether the answer itself has
    // started — the point where the model is done thinking.
    const [reasoning, setReasoning] = useState("")
    const [isAnswering, setIsAnswering] = useState(false)
    const toast = useToast()
    const { conversation_id, messages, addMessage, setConversationId } = useMessagesStore()


    function handleEvent(event: ChatMessageSSEStepEvent) {

        if (event.type === "start") {
            if (!conversation_id) {
                setConversationId(event.conversation_id)
            }
            setIsPending(true)
            setReasoning("")
            setIsAnswering(false)


        } else if (event.type === "reasoning") {
            // data.reasoning is the thinking so far: it wins over adding up the
            // chunks, so a frame that never arrived leaves no hole in the text.
            setReasoning((current) => event.data?.reasoning ?? current + (event.data?.chunk ?? ""))
        } else if (event.type === "token") {
            setIsAnswering(true)
        } else if (event.type === "complete") {
            setIsPending(false)
            setReasoning("")
            setIsAnswering(false)
            const thought = event.data?.reasoning
            const message: ChatMessageItem = {
                id: event.data?.id ?? crypto.randomUUID(),
                role: event.data?.role ?? "assistant",
                content: String(event.data?.content),
                timestamp: event.data?.timestamp ?? new Date().toISOString(),
                // Left out for a model that does not think.
                ...(thought ? { reasoning: thought } : {}),
            }
            addMessage(message)
        } else if (event.type === "error") {
            logError(event.message, "useChatMessage")
            toast.error("L'agent n'est pas disponible", "Veuillez réessayer plus tard")
            setIsPending(false)
            setReasoning("")
            setIsAnswering(false)
        }
    }

    const { state, start, reset: resetStream } = useChatSSE(handleEvent)



    const savedAnalyseId = useAnalyseStore((s) => s.savedAnalyseId)


    // A thread needs something to talk about: a running conversation, or a saved
    // analysis to start one from.
    const isEnabled = Boolean(conversation_id || savedAnalyseId)

    const sendMessage = (question: string) => {

        // Checked before the message is added, so a refused question does not
        // leave an unanswered bubble behind.
        if (!isEnabled) throw new Error("Analyse ID is required")

        addMessage({
            role: "user",
            content: question,
            id: crypto.randomUUID(),
            timestamp: new Date().toISOString(),
        })

        start(CHAT_STREAM_ENDPOINT, {
            // Omitted rather than sent as "": the API schema treats
            // conversation_id as an optional uuid, not an optional string —
            // an empty string fails validation instead of being ignored.
            ...(conversation_id ? { conversation_id } : {}),
            question,
            // Once a conversation exists, its snapshot already carries the
            // analysis context — resending analyse_id would just point back
            // at the same one.
            ...(!conversation_id ? { analyse_id: savedAnalyseId! } : {}),
        })
    }







    // Still thinking until the answer starts. A model that sends no thinking is
    // never "done thinking": the wait stays one single step for it.
    const isReasoning = isPending && !(isAnswering && reasoning.length > 0)

    return { messages, isPending, isEnabled, reasoning, isReasoning, sendMessage }


}