"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import type { BoardCard, CandidatureStatus } from "@/types"
import { ofName } from "../_lib/of-name"
import { STATUSES, statusConfig } from "../_lib/statuses"

interface StatusSelectProps {
  card: BoardCard
  onChange: (status: CandidatureStatus) => void
}

/** The status of a candidature as a coloured pill, changed on the spot. */
export function StatusSelect({ card, onChange }: StatusSelectProps) {
  const { surface, text } = statusConfig(card.status)

  return (
    <Select items={STATUSES} value={card.status} onValueChange={(status) => status && onChange(status)}>
      <SelectTrigger
        aria-label={`Statut ${ofName(card.company_name)}`}
        className={cn("h-9 w-auto min-w-30 rounded-full border-transparent px-3.5 text-sm font-bold doigt:h-11 doigt:text-sm [&_svg]:text-current", surface, text)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {STATUSES.map((status) => (
          <SelectItem key={status.value} value={status.value}>
            <span className="flex items-center gap-2.5">
              <span aria-hidden="true" className={cn("size-2.5 rounded-full", status.dot)} />
              {status.label}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
