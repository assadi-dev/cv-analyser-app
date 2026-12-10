"use client"

import type { Components } from "react-markdown"
import MarkdownContent from "@/components/ui/MarkdownContent"
import { ChatCodeBlock } from "./ChatCodeBlock"

const COMPONENTS: Components = {
  pre: ({ children }) => <ChatCodeBlock>{children}</ChatCodeBlock>,
}

/** An assistant answer: markdown, with fenced code as a CodeBlock. */
export function ChatMarkdown({ content }: { content: string }) {
  return <MarkdownContent content={content} components={COMPONENTS} />
}
