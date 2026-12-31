"use client"

import { useEffect } from "react"
import { ArrowLeft, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Card } from "@/components/ui/Card"
import type { Chat } from "../../_hooks/useChatMessage"
import type { useChatHistory } from "../../_hooks/useChatHistory"
import type { Demands } from "../../_hooks/useDemands"
import { focusConversation } from "../../_lib/chat-focus"
import { suggestionsFor, welcome } from "../../_lib/chat-suggestions"
import { ChatBubble } from "./ChatBubble"
import { ChatComposer } from "./ChatComposer"
import { ChatLostAnswer } from "./ChatLostAnswer"
import { ChatThread } from "./ChatThread"
import { ChatTopics } from "./ChatTopics"

interface ChatScreenProps {
  chat: Chat
  history: ReturnType<typeof useChatHistory>
  demands: Demands
  score: number
  question: string
  onQuestionChange: (question: string) => void
  onClose: () => void
}

export function ChatScreen({ chat, history, demands, score, question, onQuestionChange, onClose }: ChatScreenProps) {
  const isBusy = chat.isPending || history.isMissing

  useEffect(() => {
    // The results may have been scrolled: the way back is at the top.
    window.scrollTo({ top: 0 })
    focusConversation()
  }, [])

  return (
    <div className="grid gap-4 *:min-w-0 lg:h-[calc(100dvh-7.5rem)] lg:grid-cols-12 lg:grid-rows-1">
      <div className="arrive flex min-h-0 flex-col gap-5 lg:col-span-4">
        <Button variant="outline" className="self-start" onClick={onClose}>
          <ArrowLeft aria-hidden="true" />
          Retour aux résultats
        </Button>
        <ChatTopics demands={demands} score={score} />
      </div>
      <Card
        padding="sm"
        className="arrive rang-1 flex flex-col overflow-hidden p-0 max-lg:h-[calc(100dvh-20.9rem)] max-lg:min-h-96 lg:col-span-8 lg:min-h-0"
      >
        <h1 data-chat-title tabIndex={-1} className="border-b p-4 text-2xl leading-snug font-bold outline-none">
          Parlons de votre CV
        </h1>
        <div role="log" aria-label="Conversation avec l'assistant" className="min-h-0 flex-1">
          <ChatThread
            messages={chat.messages}
            demands={demands.demands}
            onAdded={(id) => demands.answer(id, "added")}
            isThinking={chat.isPending}
            reasoning={chat.reasoning}
            isReasoning={chat.isReasoning}
            onRetry={() => {
              chat.retry()
              // The button goes away with the mark.
              focusConversation()
            }}
            intro={
              <>
                <ChatBubble author="assistant">{welcome(demands.summary, demands.demands.length)}</ChatBubble>
                {history.isError && (
                  <ChatBubble author="assistant">
                    <p role="alert" className="font-bold">Vos anciens messages ne se chargent pas.</p>
                    <Button variant="outline" className="mt-3 mb-1.5" onClick={history.reload}>
                      <RotateCcw aria-hidden="true" />
                      Réessayer
                    </Button>
                  </ChatBubble>
                )}
              </>
            }
            outro={
              chat.isAnswerLost && (
                <ChatLostAnswer
                  cause={chat.lostCause}
                  onRetry={() => {
                    chat.retry()
                    // The button goes away with the message.
                    focusConversation()
                  }}
                />
              )
            }
          />
        </div>
        <ChatComposer
          question={question}
          onQuestionChange={onQuestionChange}
          onSend={chat.ask}
          suggestions={suggestionsFor(demands.selected)}
          isBusy={isBusy}
          isAnswering={chat.isPending}
          isStopping={chat.isStopping}
          onStop={() => {
            chat.stop()
            // Envoyer takes the place of the button pressed.
            focusConversation()
          }}
        />
      </Card>
    </div>
  )
}
