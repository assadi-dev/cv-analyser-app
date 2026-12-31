"use client"

import type { ReactNode } from "react"
import { ArrowDownIcon } from "lucide-react"
import { motion } from "motion/react"
import { DURATION, EASE } from "@/lib/motion"
import { PulsatingDots } from "@/components/loading-ui/pulsating-dots"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"
import { demandNamedIn } from "../../_lib/demands"
import type { ChatMessageItem, Demand } from "../../_types"
import { ChatBubble } from "./ChatBubble"
import ChatCancelled from "./ChatCancelled"
import { ChatMarkdown } from "./ChatMarkdown"
import { ChatReasoning } from "./ChatReasoning"
import { ChatScrollOnSend } from "./ChatScrollOnSend"

const MotionMessageScrollerItem = motion.create(MessageScrollerItem)

interface ChatThreadProps {
  messages: ChatMessageItem[]
  demands: Demand[]
  onAdded: (demandId: string) => void
  /** Before the first message. */
  intro: ReactNode
  /** After the last one: the answer that did not come. */
  outro?: ReactNode
  /** An answer is on its way. */
  isThinking?: boolean
  /** What the model has thought so far, for one that sends it. */
  reasoning?: string
  /** The model is still thinking; false once its answer has started. */
  isReasoning?: boolean
  /** Asks the last question again, when its answer was stopped. */
  onRetry?: () => void
}

/**
 * The thread. It follows the bottom on its own for as long as the reader is
 * there. Scrolling up to read again opts out of it; the button, or sending a
 * message, brings back to the end.
 *
 * No message is a scroll anchor: an anchored question is pinned to the top, and
 * a long answer would grow out of sight.
 */
export function ChatThread({
  messages,
  demands,
  onAdded,
  intro,
  outro,
  isThinking = false,
  reasoning = "",
  isReasoning = true,
  onRetry,
}: ChatThreadProps) {
  /** Only the last exchange can be asked again, once nothing is on its way. */
  const retryFor = (index: number) => (index === messages.length - 1 && !isThinking ? onRetry : undefined)

  return (
    <MessageScrollerProvider autoScroll>
      <ChatScrollOnSend messages={messages} />
      <MessageScroller>
        <MessageScrollerViewport aria-label="Messages">
          <MessageScrollerContent aria-busy={isThinking} className="gap-4 p-4">
            {intro}
            {messages.map((message, index) => (
              <MotionMessageScrollerItem
                key={message.id}
                messageId={message.id}
                initial={{ opacity: 0, transform: "translateY(20px)" }}
                animate={{ opacity: 1, transform: "translateY(0)" }}
                transition={{ duration: DURATION.medium, ease: EASE.smooth }}
                className="flex flex-col gap-4"
              >
                {message.role === "user" ? (
                  <>
                    <ChatBubble author="user">
                      <span className="whitespace-pre-wrap">{message.content}</span>
                    </ChatBubble>
                    {message.isCancelled && (
                      <ChatBubble author="assistant">
                        <ChatCancelled onRetry={retryFor(index)} />
                      </ChatBubble>
                    )}
                  </>
                ) : (
                  <ChatBubble author="assistant">
                    {message.reasoning && (
                      <div className="mb-2">
                        <ChatReasoning text={message.reasoning} running={false} />
                      </div>
                    )}
                    <ChatMarkdown
                      content={message.content}
                      demand={demandNamedIn(messages[index - 1]?.content ?? "", demands)}
                      onAdded={onAdded}
                    />
                    {message.isCancelled && (
                      <div className="mt-3">
                        <ChatCancelled onRetry={retryFor(index)} />
                      </div>
                    )}
                  </ChatBubble>
                )}
              </MotionMessageScrollerItem>
            ))}
            {isThinking && (
              <ChatBubble author="assistant">
                {reasoning ? (
                  <ChatReasoning text={reasoning} running={isReasoning} />
                ) : (
                  <PulsatingDots label="L'assistant réfléchit" className="h-6 w-9 text-muted-foreground" />
                )}
              </ChatBubble>
            )}
            {outro}
          </MessageScrollerContent>
        </MessageScrollerViewport>

        <MessageScrollerButton>
          <ArrowDownIcon />
          <span className="sr-only">Aller au dernier message</span>
        </MessageScrollerButton>
      </MessageScroller>
    </MessageScrollerProvider>
  )
}
