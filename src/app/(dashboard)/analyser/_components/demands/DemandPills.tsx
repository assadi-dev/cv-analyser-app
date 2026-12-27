"use client"

import { useState } from "react"
import { Button } from "@/components/ui/Button"
import { ChoiceGroup } from "@/components/ui/choice-group"
import { Pill } from "@/components/ui/pills"
import { DEMAND_STATE_LABELS } from "../../_lib/demands"
import type { Demand } from "../../_types"
import { DemandDot } from "./DemandDot"

/** Past this many, the ones the CV has already wait behind a button. */
const COVERED_SHOWN = 8

interface DemandPillsProps {
  demands: Demand[]
  selectedId: string | undefined
  onSelect: (id: string) => void
  "aria-label": string
}

export function DemandPills({ demands, selectedId, onSelect, ...props }: DemandPillsProps) {
  const [isWhole, setIsWhole] = useState(false)
  const hidden = isWhole ? [] : demands.filter(({ state }) => state === "covered").slice(COVERED_SHOWN)
  // One more pill takes no more room than the button.
  const shown = hidden.length > 1 ? demands.filter((demand) => !hidden.includes(demand) || demand.id === selectedId) : demands

  return (
    <div className="flex flex-col items-start gap-4">
      <ChoiceGroup value={selectedId ?? ""} onValueChange={onSelect} className="flex flex-wrap gap-x-2.5 gap-y-3 pb-1" {...props}>
        {shown.map(({ id, label, state }) => (
          <Pill
            key={id}
            value={id}
            aria-label={`${label}, ${DEMAND_STATE_LABELS[state]}`}
            className="inline-flex h-10 flex-none items-center gap-1.5 rounded-full pr-3.5 pl-2 text-sm doigt:h-11"
          >
            <DemandDot state={state} />
            {label}
          </Pill>
        ))}
      </ChoiceGroup>
      {shown.length < demands.length && (
        <Button variant="outline" size="sm" onClick={() => setIsWhole(true)}>
          Voir les {demands.length - shown.length} autres
        </Button>
      )}
    </div>
  )
}
