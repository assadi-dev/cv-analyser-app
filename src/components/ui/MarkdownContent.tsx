import ReactMarkdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"
import { cn } from "@/lib/utils"

interface MarkdownContentProps {
  content: string
  className?: string
  /** Swap how an element renders, e.g. `pre` for a richer code block. */
  components?: Components
}

// The text comes from the model or from a pasted offer: a picture it names would
// be fetched from someone else's server without a click. Its caption is kept.
const noPicture: Components["img"] = ({ alt }) => alt || null

/**
 * Renders LLM-produced Markdown (bold, headings, lists, links, tables) as
 * proper HTML instead of raw "**bold**"/"### heading" syntax.
 *
 * Styling is done via child selectors rather than a Tailwind typography
 * plugin, since none is installed — only spacing/weight/size needed for a
 * chat bubble, not full prose.
 */
export default function MarkdownContent({ content, className, components }: MarkdownContentProps) {
  return (
    <div
      className={cn(
        "space-y-2 wrap-anywhere",
        "[&_strong]:font-bold",
        "[&_em]:italic",
        // The titles of an answer: marked in bold, never as big as those of the page.
        "[&_:is(h1,h2,h3)]:mt-3 [&_:is(h1,h2,h3)]:font-sans [&_:is(h1,h2,h3)]:text-base [&_:is(h1,h2,h3)]:font-bold",
        "[&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5",
        "[&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5",
        "[&_a]:underline [&_a]:underline-offset-2",
        // Inline code only: the `code` inside a fence belongs to its `pre`, or
        // to a CodeBlock passed through `components`, which styles it itself.
        "[&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-black/5 [&_:not(pre)>code]:px-1 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:text-sm",
        // A plain fence only: a CodeBlock's own <pre> carries a data-slot, and
        // paints its own background and padding.
        "[&_pre:not([data-slot])]:overflow-x-auto [&_pre:not([data-slot])]:rounded [&_pre:not([data-slot])]:bg-black/5 [&_pre:not([data-slot])]:p-2",
        "[&_hr]:border-border [&_hr]:my-2",
        "[&_table]:w-full [&_table]:text-sm",
        "[&_th]:text-left [&_th]:border-b [&_th]:pb-1",
        "[&_td]:border-b [&_td]:py-1",
        className,
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ ...components, img: noPicture }}>
        {content}
      </ReactMarkdown>
    </div>
  )
}
