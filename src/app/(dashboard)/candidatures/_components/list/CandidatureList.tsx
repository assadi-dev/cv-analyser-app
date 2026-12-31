"use client"

import { useState } from "react"
import AnimatedHeight from "@/components/motion/AnimatedHeight"
import { Button } from "@/components/ui/Button"
import { useNewIds } from "@/hooks/useNewIds"
import { focusVisible } from "@/lib/focus"
import { plural } from "@/lib/plural"
import { useCardSelection } from "../../_hooks/useCardSelection"
import { CandidatureBlocks } from "./CandidatureBlocks"
import { CandidatureTable } from "./CandidatureTable"
import { SelectionBar } from "./SelectionBar"
import type { CardListProps } from "./types"

const PAGE = 10

/** The first candidatures, and more on demand. */
export function CandidatureList({ cards, onDelete, ...actions }: CardListProps) {
  const [limit, setLimit] = useState(PAGE)
  const shown = cards.slice(0, limit)
  const left = cards.length - shown.length
  const selection = useCardSelection(shown)
  const ids = cards.map(({ id }) => id)
  const newIds = useNewIds(ids)
  const rows = { ...actions, cards: shown, order: ids.join("|"), newIds, selection, onDelete: (card: CardListProps["cards"][number]) => onDelete([card]) }

  function showMore() {
    setLimit(limit + PAGE)
    // The button may be gone: on to the first of the new ones.
    focusVisible(`[data-open-card="${cards[limit]?.id}"]`)
  }

  return (
    <>
      <SelectionBar selection={selection} onDelete={() => onDelete(selection.selected)} />
      <AnimatedHeight>
        <CandidatureTable {...rows} />
        <CandidatureBlocks {...rows} />
      </AnimatedHeight>
      <div className="flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t bg-muted/50 px-4 py-3 text-muted-foreground md:px-5">
        <p aria-live="polite">
          {shown.length} sur {cards.length} {plural(cards.length, "candidature")}
        </p>
        {left > 0 && (
          <Button variant="outline" size="sm" onClick={showMore}>Afficher {Math.min(PAGE, left)} de plus</Button>
        )}
      </div>
    </>
  )
}
