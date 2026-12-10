"use client"

import { useHydrateAnalyse } from "../_hooks/useHydrateAnalyse"

interface AnalyserClientProviderProps {
    children: React.ReactNode
    conversation_id?: string
    analyse_id?: string
}

/** Restores the analysis and conversation named by the page's `?analyse_id=` / `?conversation_id=`. */
export const AnalyserClientProvider = ({ children, conversation_id, analyse_id }: AnalyserClientProviderProps) => {
    useHydrateAnalyse({ analyseId: analyse_id, conversationId: conversation_id })

    return children
}
