"use client"

import { FileText } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cvOptions } from "@/components/cv/cv-options"
import type { CVSummary } from "@/types"

interface StoredCvSelectProps {
  cvs: CVSummary[]
  /** The selected CV's id. `undefined` shows the placeholder. */
  value: string | undefined
  onChange: (id: string) => void
}

/** Lets the user run the analysis on a CV they already imported. */
export function StoredCvSelect({ cvs, value, onChange }: StoredCvSelectProps) {
  const options = cvOptions(cvs)

  return (
    <div className="flex flex-col gap-1.5 px-3 pb-3">
      <label
        htmlFor="stored-cv"
        className="text-[12px] font-bold tracking-[0.3px] text-text-secondary"
      >
        Mes CV
      </label>
      <Select
        items={options}
        value={value ?? null}
        onValueChange={(next) => {
          // null means the chosen CV left the list: never a real choice.
          if (next) onChange(next)
        }}
      >
        <SelectTrigger id="stored-cv">
          <FileText className="text-primary" aria-hidden="true" />
          <SelectValue placeholder="Sélectionner un CV existant" />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
