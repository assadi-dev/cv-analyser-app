import MarkdownContent from "@/components/ui/MarkdownContent"
import { cn } from "@/lib/utils"

/** An advice of the model, which writes in Markdown. */
export function AdviceText({ content, className }: { content: string; className?: string }) {
  return <MarkdownContent content={content} className={cn("text-pretty", className)} />
}
