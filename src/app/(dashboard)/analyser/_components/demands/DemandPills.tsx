"use client"

import { useState, type CSSProperties } from "react"
import { Button } from "@/components/ui/Button"
import { ChoiceGroup } from "@/components/ui/choice-group"
import { Pill } from "@/components/ui/pills"
import { cn } from "@/lib/utils"
import { DEMAND_STATE_LABELS } from "../../_lib/demands"
import type { Demand } from "../../_types"
import { DemandDot } from "./DemandDot"

/** Past this many, the ones the CV has already wait behind a button. */
const COVERED_SHOWN = 8

interface DemandPillsProps {
  demands: Demand[]
  selectedId: string | undefined
  onSelect: (id: string) => void
  /** They come up one after the other, as do those that were behind the button. */
  isStaggered?: boolean
  "aria-label": string
}

export function DemandPills({ demands, selectedId, onSelect, isStaggered = false, ...props }: DemandPillsProps) {
  const [isWhole, setIsWhole] = useState(false)
  // Those behind the button count from the first of them.
  const [firstCount, setFirstCount] = useState(Infinity)
  const hidden = isWhole ? [] : demands.filter(({ state }) => state === "covered").slice(COVERED_SHOWN)
  // One more pill takes no more room than the button.
  const shown = hidden.length > 1 ? demands.filter((demand) => !hidden.includes(demand) || demand.id === selectedId) : demands

  function showAll() {
    setFirstCount(shown.length)
    setIsWhole(true)
  }

  return (
    <div className="flex flex-col items-start gap-4">
      <ChoiceGroup value={selectedId ?? ""} onValueChange={onSelect} className="flex flex-wrap gap-x-2.5 gap-y-3 pb-1" {...props}>
        {shown.map(({ id, label, state }, index) => (
          <Pill
            key={id}
            value={id}
            // The group says nothing of a click on the chosen one: here, it plays the advice again.
            onClick={id === selectedId ? () => onSelect(id) : undefined}
            aria-label={`${label}, ${DEMAND_STATE_LABELS[state]}`}
            style={isStaggered ? ({ "--rang": index < firstCount ? index : index - firstCount } as CSSProperties) : undefined}
            className={cn(
              "inline-flex h-10 flex-none items-center gap-1.5 rounded-full pr-3.5 pl-2 text-sm doigt:h-11",
              isStaggered && "monte",
            )}
          >
            <DemandDot state={state} />
            {label}
          </Pill>
        ))}
      </ChoiceGroup>
      {shown.length < demands.length && (
        <Button variant="outline" size="sm" onClick={showAll}>
          Voir les {demands.length - shown.length} autres
        </Button>
      )}
    </div>
  )
}
