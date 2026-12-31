"use client"

import { Toggle } from "@base-ui/react/toggle"
import { ChoiceCheck } from "@/components/ui/choice-check"
import { ChoiceGroup, type ChoiceGroupProps } from "@/components/ui/choice-group"
import { cn } from "@/lib/utils"

/** A choice of one among a few raised tiles. The arrows move, Space or Enter chooses. */
export function ToggleTiles<TValue extends string>({ className, ...props }: ChoiceGroupProps<TValue>) {
  return <ChoiceGroup className={cn("grid w-full grid-cols-2 items-stretch gap-3 sm:grid-cols-3", className)} {...props} />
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
        "group/choice flex min-h-16 cursor-pointer items-center gap-2.5 rounded-[18px] border-2 border-contour bg-card px-3 py-2.5 text-left font-extrabold shadow-[0_3px_0_var(--relief-doux)] transition-[translate,box-shadow,background-color] duration-appui max-[380px]:gap-1.5 max-[380px]:px-2 max-[380px]:text-sm",
        "hover:bg-muted active:translate-y-[3px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-50",
        "data-pressed:translate-y-[3px] data-pressed:border-primary data-pressed:bg-secondary data-pressed:text-secondary-foreground data-pressed:shadow-none",
        className,
      )}
    >
      <ChoiceCheck className="max-[380px]:size-5" />
      <span className="flex min-w-0 flex-col leading-snug">
        {label}
        {detail && <span className="text-sm font-semibold text-muted-foreground">{detail}</span>}
      </span>
    </Toggle>
  )
}
