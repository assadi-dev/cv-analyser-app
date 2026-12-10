"use client"

import { useQuery } from "@tanstack/react-query"
import { fetchChatHistory } from "../_api/chat-message.api"
import { CHAT_HISTORY_QUERY_KEY } from "../_api/queries"
import { defaultChatHistoryApiResponse } from "../_api/initialState"

export const useChatHistory = ({ conversation_id }: { conversation_id: string | null }) => {
    // Always called, never behind an early return: the id can arrive after the
    // first render (it is read off the analysis once that has loaded), and a
    // hook that appears between two renders makes React throw.
    const { data, isLoading, error } = useQuery({
        queryKey: [CHAT_HISTORY_QUERY_KEY, conversation_id],
        queryFn: async () => await fetchChatHistory(conversation_id),
        enabled: !!conversation_id
    })

    if (!conversation_id) return defaultChatHistoryApiResponse

    return { messages: data?.messages, conversation_id: data?.conversation_id, title: data?.title, isLoading, error }
}
