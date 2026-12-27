import type { ReactNode } from "react"
import { Badge } from "@/components/ui/Badge"
import type { BoardCard } from "@/types"
import { ScoreOrAnalyse } from "../ScoreOrAnalyse"

interface CardBodyProps {
  card: BoardCard
  /** The name of the company: a button on the board, a plain text under the pointer. */
  title: ReactNode
  menu?: ReactNode
}

/** What a card says, on the board and while it is dragged. */
export function CardBody({ card, title, menu }: CardBodyProps) {
  return (
    <>
      <div className="flex items-start gap-1.5">
        <div className="flex min-w-0 flex-1 flex-col items-start">
          {title}
          <span className="text-sm leading-snug text-pretty wrap-anywhere text-muted-foreground">{card.job_title}</span>
        </div>
        {menu}
      </div>
      <div className="flex min-h-8 items-center justify-between gap-2">
        <Badge variant="purple">{card.contract_type ?? "Contrat à préciser"}</Badge>
        <ScoreOrAnalyse card={card} />
      </div>
    </>
  )
}
