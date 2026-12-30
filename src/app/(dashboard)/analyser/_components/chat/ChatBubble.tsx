import type { ReactNode } from "react"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Message, MessageContent } from "@/components/ui/message"

interface ChatBubbleProps {
  author: "user" | "assistant"
  children: ReactNode
}

export function ChatBubble({ author, children }: ChatBubbleProps) {
  const isUser = author === "user"
  const side = isUser ? "end" : "start"
  return (
    <Message align={side}>
      <MessageContent>
        <Bubble variant={isUser ? "default" : "muted"} align={side}>
          <BubbleContent className="text-base">
            <span className="sr-only">{isUser ? "Vous :" : "Assistant :"}</span>
            {children}
          </BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  )
}
