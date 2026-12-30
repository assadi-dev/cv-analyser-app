import Link from "next/link"
import { FileText, Zap } from "lucide-react"
import { buttonVariants } from "@/components/ui/button-variants"
import { ScoreValue } from "@/components/ui/score-value"
import { cn } from "@/lib/utils"
import type { BoardCard } from "@/types"
import { analysisHref } from "../../_lib/links"

/** The score and the way to its analysis, or the invitation to run one. */
export function ScorePanel({ card }: { card: BoardCard }) {
  if (card.score === null) {
    return (
      <div className="flex flex-col gap-3 rounded-xl bg-muted p-4 pb-5">
        <div>
          <p className="font-bold">Pas encore analysée</p>
          <p className="text-muted-foreground">Comparez votre CV à cette offre avant de l&apos;envoyer.</p>
        </div>
        <Link href={analysisHref(card.id)} className={cn(buttonVariants(), "w-full")}>
          <Zap aria-hidden="true" />
          Analyser cette offre
        </Link>
      </div>
    )
  }
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl bg-muted p-4">
      <p className="font-heading text-4xl leading-none font-bold tabular-nums">
        <ScoreValue score={card.score} />
      </p>
      <Link href={analysisHref(card.id)} className={buttonVariants({ variant: "outline", size: "sm" })}>
        <FileText aria-hidden="true" />
        Voir l&apos;analyse
      </Link>
    </div>
  )
}
