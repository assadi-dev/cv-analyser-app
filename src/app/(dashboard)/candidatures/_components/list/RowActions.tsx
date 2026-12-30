"use client"

import Link from "next/link"
import { ChartColumn, Eye, Pencil, Trash2, Zap } from "lucide-react"
import type { ReactElement } from "react"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/components/ui/button-variants"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import type { BoardCard } from "@/types"
import { analysisHref } from "../../_lib/links"
import { ofName } from "../../_lib/of-name"

interface RowActionsProps {
  card: BoardCard
  onOpen: () => void
  onEdit: () => void
  onDelete: () => void
}

function Hint({ text, children }: { text: string; children: ReactElement<Record<string, unknown>> }) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent>{text}</TooltipContent>
    </Tooltip>
  )
}

/** What can be done with one candidature, without opening it first. */
export function RowActions({ card, onOpen, onEdit, onDelete }: RowActionsProps) {
  const name = card.company_name
  const results = card.score === null ? "Analyser l'offre" : "Voir les résultats"

  return (
    <div className="flex items-center gap-2 pb-0.5">
      <Hint text="Modifier">
        <Button variant="outline" size="icon-xs" aria-label={`Modifier ${name}`} onClick={onEdit}>
          <Pencil aria-hidden="true" />
        </Button>
      </Hint>
      <Hint text="Fiche">
        <Button variant="outline" size="icon-xs" aria-label={`Fiche ${ofName(name)}`} onClick={onOpen}>
          <Eye aria-hidden="true" />
        </Button>
      </Hint>
      <Hint text={results}>
        <Link
          href={analysisHref(card.id)}
          aria-label={`${results} : ${name}`}
          className={buttonVariants({ variant: "outline", size: "icon-xs" })}
        >
          {card.score === null ? <Zap aria-hidden="true" /> : <ChartColumn aria-hidden="true" />}
        </Link>
      </Hint>
      <Hint text="Supprimer">
        <Button variant="danger" size="icon-xs" aria-label={`Supprimer ${name}`} onClick={onDelete}>
          <Trash2 aria-hidden="true" />
        </Button>
      </Hint>
    </div>
  )
}
