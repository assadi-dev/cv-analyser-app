"use client"

import { ArrowDown, ArrowRightLeft, ArrowUp } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import type { BoardCard, CandidatureMovePayload } from "@/types"
import { STATUSES } from "../../_lib/statuses"

interface MoveMenuProps {
  card: BoardCard
  /** Its neighbours on screen. */
  above?: BoardCard
  below?: BoardCard
  onMove: (to: CandidatureMovePayload) => void
}

const stop = (event: { stopPropagation: () => void }) => event.stopPropagation()

/** Moves a card without dragging it: with the keyboard, the finger or the mouse. */
export function MoveMenu({ card, above, below, onMove }: MoveMenuProps) {
  return (
    // Pressing the button must not start a drag of the card around it.
    <div onMouseDown={stop} onTouchStart={stop} className="-mt-1 -mr-1 shrink-0">
      <DropdownMenu>
        <DropdownMenuTrigger
          data-move-card={card.id}
          aria-label={`Déplacer ${card.company_name}`}
          className="flex size-9 cursor-pointer items-center justify-center rounded-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-accent-foreground data-popup-open:bg-muted data-popup-open:text-accent-foreground doigt:size-11"
        >
          <ArrowRightLeft className="size-4" aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Déplacer vers</DropdownMenuLabel>
            {STATUSES.filter((status) => status.value !== card.status).map((status) => (
              <DropdownMenuItem
                key={status.value}
                onClick={() => onMove({ status: status.value, before_id: null, after_id: null })}
              >
                <span aria-hidden="true" className={cn("mx-[3px] size-2.5 rounded-full", status.dot)} />
                {status.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel>Changer l&apos;ordre</DropdownMenuLabel>
            <DropdownMenuItem
              disabled={!above}
              onClick={() => above && onMove({ status: card.status, before_id: null, after_id: above.id })}
            >
              <ArrowUp aria-hidden="true" />
              Monter
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={!below}
              onClick={() => below && onMove({ status: card.status, before_id: below.id, after_id: null })}
            >
              <ArrowDown aria-hidden="true" />
              Descendre
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
