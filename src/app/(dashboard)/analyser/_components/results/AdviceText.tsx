import type { Components } from "react-markdown"
import MarkdownContent from "@/components/ui/MarkdownContent"
import { cn } from "@/lib/utils"

// The advice follows an offer someone else wrote: no picture it names is fetched.
const COMPONENTS: Components = { img: () => null }

/** An advice of the model, which writes in Markdown. */
export function AdviceText({ content, className }: { content: string; className?: string }) {
  return <MarkdownContent content={content} components={COMPONENTS} className={cn("text-pretty", className)} />
}
