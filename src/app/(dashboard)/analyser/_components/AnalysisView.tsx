"use client"

import { useState } from "react"
import { focusVisible } from "@/lib/focus"
import type { Analyse } from "@/types"
import { useChatHistory } from "../_hooks/useChatHistory"
import { useChatMessage } from "../_hooks/useChatMessage"
import { useDemands } from "../_hooks/useDemands"
import type { AnalyserParams } from "../_hooks/useAnalyserParams"
import { ChatScreen } from "./chat/ChatScreen"
import { ResultsScreen } from "./results/ResultsScreen"

interface AnalysisViewProps {
  analyse: Analyse
  params: AnalyserParams
}

/**
 * The results and the chat about them, one at a time. The conversation lives
 * here: an answer still comes while the user reads the results again.
 */
export function AnalysisView({ analyse, params: { isChatOpen, openChat, closeChat } }: AnalysisViewProps) {
  const demands = useDemands(analyse)
  const chat = useChatMessage(analyse.id)
  const history = useChatHistory(analyse.conversation_id ?? null)
  const [question, setQuestion] = useState("")

  if (!isChatOpen) return <ResultsScreen analyse={analyse} demands={demands} onOpenChat={openChat} />
  return (
    <ChatScreen
      chat={chat}
      history={history}
      demands={demands}
      score={analyse.score_global}
      question={question}
      onQuestionChange={setQuestion}
      onClose={() => {
        closeChat()
        focusVisible("[data-open-chat]")
      }}
    />
  )
}
