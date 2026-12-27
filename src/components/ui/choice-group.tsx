"use client"

import type { ReactNode, Ref } from "react"
import { ToggleGroup } from "@base-ui/react/toggle-group"

export interface ChoiceGroupProps<TValue extends string> {
  /** Empty while nothing is chosen. */
  value: TValue | ""
  onValueChange: (value: TValue) => void
  children: ReactNode
  disabled?: boolean
  className?: string
  ref?: Ref<HTMLDivElement>
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
}

/** A choice of one among a few, without a look. The arrows move, Space or Enter chooses. */
export function ChoiceGroup<TValue extends string>({ value, onValueChange, ...props }: ChoiceGroupProps<TValue>) {
  return (
    <ToggleGroup
      value={value ? [value] : []}
      // Pressing the chosen one again would leave nothing chosen: ignored.
      onValueChange={([next]) => next && onValueChange(next as TValue)}
      {...props}
    />
  )
}
