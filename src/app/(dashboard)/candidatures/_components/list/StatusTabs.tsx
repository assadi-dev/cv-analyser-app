"use client"

import { Toggle } from "@base-ui/react/toggle"
import { ChoiceGroup } from "@/components/ui/choice-group"
import SlidingThumb from "@/components/ui/sliding-thumb"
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
      className="group/thumb relative isolate flex gap-1 overflow-x-auto border-b p-3"
    >
      <SlidingThumb value={status ?? ALL} className="rounded-[10px] bg-secondary" />
      {tabs.map((tab) => (
        <Toggle
          key={tab.value}
          value={tab.value}
          data-status-tab
          className="flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-[10px] px-3.5 font-bold whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted data-pressed:text-secondary-foreground not-group-data-thumb/thumb:data-pressed:bg-secondary group-data-thumb/thumb:data-pressed:hover:bg-transparent doigt:h-11"
        >
          {tab.label}
          <span className="font-semibold tabular-nums">{tab.count}</span>
        </Toggle>
      ))}
    </ChoiceGroup>
  )
}
