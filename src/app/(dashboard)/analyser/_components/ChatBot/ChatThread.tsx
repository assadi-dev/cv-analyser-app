"use client"

import { ArrowDownIcon, MessageCircleDashedIcon } from "lucide-react"
import { motion } from "motion/react"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Message, MessageContent } from "@/components/ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"
import type { ChatMessageItem } from "../../_types"
import { ChatMarkdown } from "./ChatMarkdown"
import { ChatReasoning } from "./ChatReasoning"
import { ChatScrollOnSend } from "./ChatScrollOnSend"

const MotionMessageScrollerItem = motion.create(MessageScrollerItem)

export function ChatEmpty() {
  return (
    <Empty className="h-full">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <MessageCircleDashedIcon />
        </EmptyMedia>
        <EmptyTitle>Aucune question</EmptyTitle>
        <EmptyDescription>
          Posez une question sur votre analyse et l&apos;assistant IA vous répondra.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

interface ChatThreadProps {
  messages: ChatMessageItem[]
  /** An answer is on its way. */
  isThinking?: boolean
  /** What the model has thought so far, for one that sends it. */
  reasoning?: string
  /** The model is still thinking; false once its answer has started. */
  isReasoning?: boolean
}

/**
 * The thread. It follows the bottom on its own — a new question, the thinking
 * that grows line by line, the answer — for as long as the reader is at the
 * bottom. Scrolling up to re-read opts out of it, and the button brings the
 * reader back to the latest message — as does sending a message of their own.
 *
 * No message is a scroll anchor: an anchored question is pinned to the top and
 * the thread stops following the bottom, so a long answer would grow out of
 * sight.
 */
export function ChatThread({
  messages,
  isThinking = false,
  reasoning = "",
  isReasoning = true,
}: ChatThreadProps) {
  return (
    <MessageScrollerProvider autoScroll>
      <ChatScrollOnSend messages={messages} />
      <MessageScroller>
        <MessageScrollerViewport className="px-1">
          <MessageScrollerContent aria-busy={isThinking} className="px-1">
            {messages.map((message) => (
              <ChatThreadItem key={message.id} message={message} />
            ))}

            {isThinking && (
              <Message role="status">
                <MessageContent className="w-full p-3">
                  <ChatReasoning text={reasoning} running={isReasoning} />
                </MessageContent>
              </Message>
            )}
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

function ChatThreadItem({ message }: { message: ChatMessageItem }) {
  const isUser = message.role === "user"

  return (
    <MotionMessageScrollerItem
      animate={{ opacity: 1, transform: "translateY(0)" }}
      initial={{ opacity: 0, transform: "translateY(20px)" }}
      exit={{ opacity: 0, transform: "translateY(20px)" }}
      transition={{ duration: 0.3 }}
      messageId={message.id}
    >
      <Message align={isUser ? "end" : "start"}>
        {isUser ? (
          <MessageContent className="w-full">
            <Bubble variant="default">
              <BubbleContent className="whitespace-pre-wrap">{message.content}</BubbleContent>
            </Bubble>
          </MessageContent>
        ) : (
          <MessageContent className="w-full gap-3 p-3 text-left">
            {message.reasoning && <ChatReasoning text={message.reasoning} running={false} />}
            <ChatMarkdown content={message.content} />
          </MessageContent>
        )}
      </Message>
    </MotionMessageScrollerItem>
  )
}
