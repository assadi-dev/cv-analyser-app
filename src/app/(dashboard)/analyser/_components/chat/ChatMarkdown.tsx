"use client"

import type { Components } from "react-markdown"
import MarkdownContent from "@/components/ui/MarkdownContent"
import { textOf } from "../../_lib/markdown-text"
import type { Demand } from "../../_types"
import { ChatCodeBlock } from "./ChatCodeBlock"
import { ChatCvLine } from "./ChatCvLine"

interface ChatMarkdownProps {
  content: string
  /** The demand the question was about. */
  demand?: Demand
  onAdded: (demandId: string) => void
}

/** An answer: fenced code can be copied, and so can a quote, the way the assistant gives a line for the CV. */
export function ChatMarkdown({ content, demand, onAdded }: ChatMarkdownProps) {
  const components: Components = {
    pre: ({ children }) => <ChatCodeBlock>{children}</ChatCodeBlock>,
    blockquote: ({ children, node }) => (
      <ChatCvLine text={textOf(node).trim()} demand={demand} onAdded={onAdded}>{children}</ChatCvLine>
    ),
  }
  return <MarkdownContent content={content} components={components} />
}
