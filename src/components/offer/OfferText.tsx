import type { Components } from "react-markdown"
import MarkdownContent from "@/components/ui/MarkdownContent"
import { cn } from "@/lib/utils"

/** The text comes from somewhere else: its links leave the page alone, its pictures are not fetched. */
const COMPONENTS: Components = {
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
  ),
  img: ({ alt }) => alt || null,
}

/** An offer as it was pasted: Markdown takes shape, plain text keeps its lines. */
export function OfferText({ text, className }: { text: string; className?: string }) {
  return (
    <MarkdownContent
      content={text}
      components={COMPONENTS}
      className={cn("leading-relaxed text-pretty [&_p]:whitespace-pre-line [&>:first-child]:mt-0", className)}
    />
  )
}
