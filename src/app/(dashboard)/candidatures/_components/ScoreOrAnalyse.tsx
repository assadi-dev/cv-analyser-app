import Link from "next/link"
import { Zap } from "lucide-react"
import { buttonVariants } from "@/components/ui/button-variants"
import { cn } from "@/lib/utils"
import type { BoardCard } from "@/types"
import { analysisHref } from "../_lib/links"

/** The score of the offer, or the button that gets one. */
export function ScoreOrAnalyse({ card }: { card: BoardCard }) {
  if (card.score !== null) {
    return (
      <span className="font-heading text-xl leading-none font-bold tabular-nums">
        {card.score}
        <span className="sr-only"> sur 100</span>
      </span>
    )
  }
  return (
    <Link
      href={analysisHref(card.id)}
      aria-label={`Analyser l'offre ${card.company_name}`}
      className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-8 rounded-[11px] px-2.5 text-xs [--tranche:2px]")}
    >
      <Zap aria-hidden="true" />
      Analyser
    </Link>
  )
}
