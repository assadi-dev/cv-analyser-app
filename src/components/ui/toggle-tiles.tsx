"use client"

import type { ReactNode, Ref } from "react"
import { Toggle } from "@base-ui/react/toggle"
import { ToggleGroup } from "@base-ui/react/toggle-group"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

interface ToggleTilesProps<TValue extends string> {
  /** Empty while nothing is chosen. */
  value: TValue | ""
  onValueChange: (value: TValue) => void
  children: ReactNode
  disabled?: boolean
  className?: string
  ref?: Ref<HTMLDivElement>
  "aria-label": string
  "aria-describedby"?: string
}

/** A choice of one among a few raised tiles. The arrows move, Space or Enter chooses. */
export function ToggleTiles<TValue extends string>({ value, onValueChange, className, ...props }: ToggleTilesProps<TValue>) {
  return (
    <ToggleGroup
      value={value ? [value] : []}
      // Pressing the chosen tile again would leave nothing chosen: ignored.
      onValueChange={([next]) => next && onValueChange(next as TValue)}
      className={cn("grid w-full grid-cols-2 items-stretch gap-3 sm:grid-cols-3", className)}
      {...props}
    />
  )
}

interface ToggleTileProps {
  value: string
  label: string
  detail?: string
  className?: string
}

export function ToggleTile({ value, label, detail, className }: ToggleTileProps) {
  return (
    <Toggle
      value={value}
      className={cn(
        "group/tile flex min-h-16 cursor-pointer items-center gap-2.5 rounded-[18px] border-2 border-contour bg-card px-3 py-2.5 text-left font-extrabold shadow-[0_3px_0_var(--relief-doux)] transition-[translate,box-shadow,background-color] duration-100 max-[380px]:gap-1.5 max-[380px]:px-2 max-[380px]:text-sm",
        "hover:bg-muted active:translate-y-[3px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-50",
        "data-pressed:translate-y-[3px] data-pressed:border-primary data-pressed:bg-secondary data-pressed:text-secondary-foreground data-pressed:shadow-none",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-6 shrink-0 max-[380px]:size-5 items-center justify-center rounded-full border-2 border-dashed border-contour text-transparent group-data-pressed/tile:border-solid group-data-pressed/tile:border-primary group-data-pressed/tile:bg-primary group-data-pressed/tile:text-primary-foreground"
      >
        <Check className="size-3.5" strokeWidth={3.5} />
      </span>
      <span className="flex min-w-0 flex-col leading-snug">
        {label}
        {detail && <span className="text-sm font-semibold text-muted-foreground">{detail}</span>}
      </span>
    </Toggle>
  )
}
