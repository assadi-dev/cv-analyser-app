"use client"

import { useEffect } from "react"
import { useAnalyseStore } from "@/store/analyse.store"
import { useMessagesStore } from "@/store/useMessagesStore"
import type { Analyse } from "@/types"
import { messagesMapperFromApiResponse } from "../_api/initialState"
import { useChatHistory } from "./useChatHistory"
import { useRetrieveAnalyses } from "./useRetrieveAnalyses"

interface UseHydrateAnalyseParams {
  /** Saved analysis to bring back: its scores, recommendations and conversation. */
  analyseId?: string | null
  /** Conversation to resume. Left out, it is read off the analysis itself. */
  conversationId?: string | null
}

/**
 * Puts a saved analysis, and the chat that goes with it, back into the stores
 * the page renders from.
 *
 * Used both for links that carry the ids (`?analyse_id=`) and for a candidature
 * that kept its analysis: either way the user finds the results, the
 * recommendations and the conversation where they left them.
 */
export function useHydrateAnalyse({ analyseId, conversationId }: UseHydrateAnalyseParams) {
  const { analyse } = useRetrieveAnalyses({ analyse_id: analyseId ?? null })

  // The analysis knows its own conversation (set on its first chat message).
  const resolvedConversationId =
    conversationId || (analyseId ? analyse?.conversation_id : null) || null
  const { messages } = useChatHistory({ conversation_id: resolvedConversationId })

  const setCurrentAnalyse = useAnalyseStore((s) => s.setCurrentAnalyse)
  const setSavedAnalyseId = useAnalyseStore((s) => s.setSavedAnalyseId)
  const setConversationId = useMessagesStore((s) => s.setConversationId)
  const setMessages = useMessagesStore((s) => s.setMessages)

  useEffect(() => {
    if (!analyse || !analyseId) return

    const current: Analyse = {
      id: analyse.id,
      job_description: analyse.job_description,
      score_global: analyse.score_global,
      score_ats: analyse.score_ats,
      score_competences: analyse.score_competences,
      score_experience: analyse.score_experience,
      keywords_found: analyse.keywords_found,
      keywords_missing: analyse.keywords_missing,
      recommandations: analyse.recommandations,
      ai_provider: analyse.ai_provider,
      ai_model: analyse.ai_model,
      created_at: analyse.created_at,
      updated_at: analyse.updated_at,
      cv_id: analyse.cv_id || null,
      chat_history: [],
    }

    setCurrentAnalyse(current)
    setSavedAnalyseId(analyse.id)
  }, [analyse, analyseId, setCurrentAnalyse, setSavedAnalyseId])

  useEffect(() => {
    if (!resolvedConversationId || !messages) return
    setConversationId(resolvedConversationId)

    if (messages.length === 0) return
    setMessages(messagesMapperFromApiResponse(messages))
  }, [resolvedConversationId, messages, setConversationId, setMessages])
}
