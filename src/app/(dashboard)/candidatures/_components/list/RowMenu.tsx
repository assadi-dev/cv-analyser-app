"use client"

import Link from "next/link"
import { ChartColumn, Eye, Pencil, Trash2, Zap } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { MenuDots } from "@/components/ui/menu-dots"
import type { BoardCard } from "@/types"
import { analysisHref } from "../../_lib/links"

interface RowMenuProps {
  card: BoardCard
  onOpen: () => void
  onEdit: () => void
  onDelete: () => void
}

/** The actions of a row, gathered behind one button where room is short. */
export function RowMenu({ card, onOpen, onEdit, onDelete }: RowMenuProps) {
  return (
    <DropdownMenu>
      <MenuDots label={`Actions : ${card.company_name}`} />
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onEdit}>
          <Pencil aria-hidden="true" />
          Modifier
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onOpen}>
          <Eye aria-hidden="true" />
          Fiche
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href={analysisHref(card.id)} />}>
          {card.score === null ? <Zap aria-hidden="true" /> : <ChartColumn aria-hidden="true" />}
          {card.score === null ? "Analyser l'offre" : "Voir les résultats"}
        </DropdownMenuItem>
        <DropdownMenuItem variant="danger" onClick={onDelete}>
          <Trash2 aria-hidden="true" />
          Supprimer
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
