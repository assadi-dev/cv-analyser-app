"use client"

import { SectionCard } from "@/components/layout/SectionCard"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Demands } from "../../_hooks/useDemands"
import { DEMAND_STATE_LABELS } from "../../_lib/demands"
import { DemandPills } from "../demands/DemandPills"

const LABEL = "Sujet de la conversation"

/** What the suggested questions are about. */
export function ChatTopics({ demands, score }: { demands: Demands; score: number }) {
  const { selected, select, summary } = demands
  const items = demands.demands.map(({ id, label, state }) => ({ value: id, label: `${label}, ${DEMAND_STATE_LABELS[state]}` }))

  return (
    <SectionCard
      title="On parle de quoi ?"
      description={`${summary.title}, score de ${score} sur 100.`}
      className="lg:min-h-0 lg:overflow-y-auto"
    >
      {selected && (
        <>
          <div className="max-lg:hidden">
            <DemandPills demands={demands.demands} selectedId={selected.id} onSelect={select} aria-label={LABEL} />
          </div>
          <div className="lg:hidden">
            <Select items={items} value={selected.id} onValueChange={(id) => id && select(id)}>
              <SelectTrigger aria-label={LABEL}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {items.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </>
      )}
    </SectionCard>
  )
}
