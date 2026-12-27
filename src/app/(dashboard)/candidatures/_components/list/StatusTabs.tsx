"use client"

import { Toggle } from "@base-ui/react/toggle"
import { ChoiceGroup } from "@/components/ui/choice-group"
import type { BoardCard, CandidatureStatus } from "@/types"
import { STATUSES } from "../../_lib/statuses"

const ALL = "all"

interface StatusTabsProps {
  /** What the search and the contract let through. */
  cards: BoardCard[]
  status: CandidatureStatus | null
  onChange: (status: CandidatureStatus | null) => void
}

/** One status or all of them, with how many candidatures each holds. */
export function StatusTabs({ cards, status, onChange }: StatusTabsProps) {
  const tabs = [
    { value: ALL, label: "Toutes", count: cards.length } as const,
    ...STATUSES.map(({ value, label }) => ({ value, label, count: cards.filter((card) => card.status === value).length })),
  ]

  return (
    <ChoiceGroup<CandidatureStatus | typeof ALL>
      aria-label="Filtrer par statut"
      value={status ?? ALL}
      onValueChange={(value) => onChange(value === ALL ? null : value)}
      // `p-3` keeps the focus ring inside the part that scrolls.
      className="flex gap-1 overflow-x-auto border-b p-3"
    >
      {tabs.map((tab) => (
        <Toggle
          key={tab.value}
          value={tab.value}
          data-status-tab
          className="flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-[10px] px-3.5 font-bold whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted data-pressed:bg-secondary data-pressed:text-secondary-foreground doigt:h-11"
        >
          {tab.label}
          <span className="font-semibold tabular-nums">{tab.count}</span>
        </Toggle>
      ))}
    </ChoiceGroup>
  )
}
