import type { CSSProperties } from "react"
import { Badge } from "@/components/ui/Badge"
import { cn } from "@/lib/utils"
import type { ExampleCandidature } from "../../_lib/example"

interface FilmCandidatureProps {
  candidature: ExampleCandidature
  className?: string
  style?: CSSProperties
  scoreAnchor?: string
  /** The score can be in flight: its place stays empty. */
  isScoreShown?: boolean
}

/** The look of a card of the board, with nothing to click. */
export function FilmCandidature({ candidature, className, style, scoreAnchor, isScoreShown = true }: FilmCandidatureProps) {
  const { company, title, contract, score } = candidature
  return (
    <div className={cn("flex flex-col gap-2 rounded-[14px] border bg-card p-3", className)} style={style}>
      <div className="flex flex-col">
        <span className="truncate leading-snug font-bold">{company}</span>
        <span className="text-sm leading-snug text-pretty text-muted-foreground">{title}</span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <Badge variant="purple">{contract}</Badge>
        <span
          data-anchor={scoreAnchor}
          className={cn("font-heading text-xl leading-none font-bold tabular-nums", !isScoreShown && "invisible")}
        >
          {score}
        </span>
      </div>
    </div>
  )
}
