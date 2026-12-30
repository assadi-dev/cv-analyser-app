"use client"

import { Children, isValidElement, type ReactNode } from "react"
import { useHighlightedCode } from "@/hooks/use-highlighted-code"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block"

interface Fence {
  language: string
  code: string
}

/** react-markdown renders a fence as `<pre><code class="language-ts">…</code></pre>`. */
function readFence(children: ReactNode): Fence | null {
  const child = Children.toArray(children)[0]
  if (!isValidElement<{ className?: string; children?: ReactNode }>(child)) return null

  const language = /language-([\w+-]+)/.exec(child.props.className ?? "")?.[1] ?? "text"
  // The trailing newline of a fence is not a line of the code.
  const code = Children.toArray(child.props.children).join("").replace(/\n$/, "")

  return { language, code }
}

function HighlightedCodeBlock({ language, code }: Fence) {
  const lines = useHighlightedCode(code, language)

  return (
    <CodeBlock size="sm">
      <CodeBlockHeader>
        <CodeBlockTitle>{language}</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={code} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent wrap>
        {lines.map((line, index) => (
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  )
}

/** A fenced block of an answer, highlighted and copyable. Plugs in as markdown's `pre`. */
export function ChatCodeBlock({ children }: { children?: ReactNode }) {
  const fence = readFence(children)

  // Not a fence we understand: keep what markdown produced.
  if (!fence) return <pre>{children}</pre>

  return <HighlightedCodeBlock {...fence} />
}
