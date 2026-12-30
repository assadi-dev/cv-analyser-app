import { Check } from "lucide-react"
import { Badge } from "@/components/ui/Badge"

/** In milliseconds. A long list goes faster, not to be still coming when the next step starts. */
const GAP = 80
const LONGEST = 1400

/** They all come in the same answer, and show one after the other. Their places are kept: nothing moves meanwhile. */
export function FoundWords({ words }: { words: string[] }) {
  const gap = Math.min(GAP, LONGEST / words.length)

  return words.map((word, index) => (
    <Badge
      key={word}
      variant="purple"
      style={{ animationDelay: `${Math.round(index * gap)}ms` }}
      className="animate-in fade-in zoom-in-75 slide-in-from-bottom-2 fill-mode-backwards duration-420 ease-[cubic-bezier(.3,1.5,.5,1)]"
    >
      <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
      {word}
    </Badge>
  ))
}
